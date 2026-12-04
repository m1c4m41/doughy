// Tiny stateless proxy between the Budget web app and Plaid.
// It holds the Plaid client id + secret (never shipped to the browser) and stores nothing.
//
// Secrets (set with `wrangler secret put`, never committed): PLAID_CLIENT_ID, PLAID_SECRET, APP_KEY
// Vars (wrangler.toml): PLAID_ENV, ALLOWED_ORIGINS, REDIRECT_URI

const PLAID_HOSTS = {
  sandbox: 'https://sandbox.plaid.com',
  production: 'https://production.plaid.com',
};

function corsHeaders(request, env) {
  const origin = request.headers.get('origin');
  const allowed = (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
  const h = { vary: 'origin' };
  if (origin && allowed.includes(origin)) {
    h['access-control-allow-origin'] = origin;
    h['access-control-allow-headers'] = 'content-type,x-app-key';
    h['access-control-allow-methods'] = 'POST,OPTIONS';
    h['access-control-max-age'] = '86400';
  }
  return h;
}

function reply(data, status, headers) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...headers, 'content-type': 'application/json' },
  });
}

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function plaid(env, path, body) {
  const base = PLAID_HOSTS[env.PLAID_ENV] || PLAID_HOSTS.sandbox;
  const res = await fetch(base + path, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    // Trim: a stray space or newline from pasting into a hidden prompt is easy to miss.
    body: JSON.stringify({
      client_id: (env.PLAID_CLIENT_ID || '').trim(),
      secret: (env.PLAID_SECRET || '').trim(),
      ...body,
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error_message || `Plaid returned ${res.status}`);
    err.code = data.error_code || 'PLAID_ERROR';
    err.status = res.status;
    throw err;
  }
  return data;
}

// Keep only what the app needs, so less data crosses the wire.
function slimAccount(a) {
  return { id: a.account_id, name: a.name || a.official_name || 'Account', mask: a.mask || '', type: a.type || '', subtype: a.subtype || '' };
}

function slimTxn(t) {
  return {
    id: t.transaction_id,
    date: t.date,
    name: t.merchant_name || t.name,
    amount: t.amount, // Plaid: positive = money out
    pending: !!t.pending,
    account: t.account_id || null,
    time: t.datetime || t.authorized_datetime || null, // many banks only give a date
    category: t.personal_finance_category?.primary || null,
    detail: t.personal_finance_category?.detailed || null,
  };
}

const routes = {
  // Reports only shapes (lengths), never the values, to debug mis-pasted secrets.
  async '/diagnose'(env) {
    const cid = env.PLAID_CLIENT_ID || '';
    const sec = env.PLAID_SECRET || '';
    // First 8 hex chars of SHA-256 of the trimmed value: lets you check "is this the same value
    // I have?" without revealing anything usable.
    const fp = async (s) => {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s.trim()));
      return Array.from(new Uint8Array(buf).slice(0, 4), (b) => b.toString(16).padStart(2, '0')).join('');
    };
    return {
      clientIdFingerprint: await fp(cid),
      secretFingerprint: await fp(sec),
      keyRequired: !!env.APP_KEY,
      plaidEnv: env.PLAID_ENV || '(unset, using sandbox)',
      clientIdLength: cid.length,
      secretLength: sec.length,
      clientIdHasExtraWhitespace: cid !== cid.trim(),
      secretHasExtraWhitespace: sec !== sec.trim(),
      clientIdEqualsSecret: cid !== '' && cid === sec,
      appKeyEqualsClientId: cid !== '' && cid === (env.APP_KEY || ''),
    };
  },

  async '/link-token'(env) {
    const body = {
      client_name: 'Budget',
      language: 'en',
      country_codes: ['US'],
      user: { client_user_id: 'budget-single-user' },
      products: ['transactions'],
      transactions: { days_requested: 365 },
    };
    if (env.REDIRECT_URI) body.redirect_uri = env.REDIRECT_URI;
    const data = await plaid(env, '/link/token/create', body);
    return { link_token: data.link_token };
  },

  async '/exchange'(env, input) {
    if (typeof input.public_token !== 'string') throw badRequest('public_token required');
    const data = await plaid(env, '/item/public_token/exchange', { public_token: input.public_token });
    return { access_token: data.access_token, item_id: data.item_id };
  },

  async '/sync'(env, input) {
    if (typeof input.access_token !== 'string') throw badRequest('access_token required');
    let cursor = typeof input.cursor === 'string' && input.cursor ? input.cursor : undefined;
    const added = [];
    const modified = [];
    const removed = [];
    const accounts = new Map();
    for (let page = 0; page < 40; page++) {
      const data = await plaid(env, '/transactions/sync', {
        access_token: input.access_token,
        cursor,
        count: 500,
      });
      for (const a of data.accounts || []) accounts.set(a.account_id, slimAccount(a));
      added.push(...data.added.map(slimTxn));
      modified.push(...data.modified.map(slimTxn));
      removed.push(...data.removed.map((r) => r.transaction_id));
      cursor = data.next_cursor;
      if (!data.has_more) return { added, modified, removed, next_cursor: cursor, accounts: [...accounts.values()] };
    }
    throw badRequest('Too many pages; try again');
  },
};

function badRequest(message) {
  const e = new Error(message);
  e.status = 400;
  e.code = 'BAD_REQUEST';
  return e;
}

export default {
  async fetch(request, env) {
    const cors = corsHeaders(request, env);
    const origin = request.headers.get('origin');
    if (origin && !cors['access-control-allow-origin']) {
      return reply({ error: 'Origin not allowed' }, 403, cors);
    }
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (request.method !== 'POST') return reply({ error: 'POST only' }, 405, cors);

    if (env.APP_KEY) {
      if (!safeEqual(request.headers.get('x-app-key') || '', env.APP_KEY)) {
        return reply({ error: 'Wrong or missing sync key' }, 401, cors);
      }
    } else if (!origin) {
      // No key configured: only browser requests from an allowed site get through
      // (the origin check above already rejected disallowed sites).
      return reply({ error: 'Browser requests only' }, 401, cors);
    }

    const path = new URL(request.url).pathname;
    const handler = Object.prototype.hasOwnProperty.call(routes, path) ? routes[path] : null;
    if (!handler) return reply({ error: 'Not found' }, 404, cors);

    try {
      const input = await request.json().catch(() => ({}));
      return reply(await handler(env, input), 200, cors);
    } catch (e) {
      return reply({ error: e.message, code: e.code || 'ERROR' }, e.status || 500, cors);
    }
  },
};
