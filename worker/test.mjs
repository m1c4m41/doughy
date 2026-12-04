// Run with: node worker/test.mjs   (mocks Plaid, no network or keys needed)
import assert from 'node:assert/strict';
import worker from './index.js';

const env = {
  PLAID_CLIENT_ID: 'cid',
  PLAID_SECRET: 'sec',
  APP_KEY: 'correct-key',
  PLAID_ENV: 'sandbox',
  ALLOWED_ORIGINS: 'https://m1c4m41.github.io',
  REDIRECT_URI: 'https://m1c4m41.github.io/doughy/',
};

const calls = [];
globalThis.fetch = async (url, init) => {
  const body = JSON.parse(init.body);
  calls.push({ url, body });
  const json = (o, status = 200) => new Response(JSON.stringify(o), { status });
  if (url.endsWith('/link/token/create')) return json({ link_token: 'link-sandbox-abc' });
  if (url.endsWith('/item/public_token/exchange'))
    return body.public_token === 'bad'
      ? json({ error_code: 'INVALID_PUBLIC_TOKEN', error_message: 'nope' }, 400)
      : json({ access_token: 'access-sandbox-1', item_id: 'item1' });
  if (url.endsWith('/transactions/sync')) {
    const tx = (id) => ({
      transaction_id: id,
      date: '2026-12-01',
      name: 'RAW ' + id,
      merchant_name: id === 't1' ? 'Whole Foods' : null,
      amount: 12.5,
      pending: false,
      account_id: 'acc-1',
      datetime: '2026-12-01T15:42:00Z',
      personal_finance_category: { primary: 'FOOD_AND_DRINK', detailed: 'FOOD_AND_DRINK_GROCERIES' },
    });
    const accounts = [{ account_id: 'acc-1', name: 'EveryDay Checking', mask: '1234', type: 'depository', subtype: 'checking', balances: { current: 99999 } }];
    return body.cursor
      ? json({ accounts, added: [tx('t2')], modified: [], removed: [{ transaction_id: 't0' }], next_cursor: 'c2', has_more: false })
      : json({ accounts, added: [tx('t1')], modified: [], removed: [], next_cursor: 'c1', has_more: true });
  }
  return json({}, 404);
};

const call = (path, body, headers = {}, method = 'POST') =>
  worker.fetch(
    new Request('https://w.example' + path, {
      method,
      headers: { 'content-type': 'application/json', origin: 'https://m1c4m41.github.io', ...headers },
      body: method === 'POST' ? JSON.stringify(body ?? {}) : undefined,
    }),
    env
  );

// auth
assert.equal((await call('/link-token', {}, {})).status, 401, 'missing key rejected');
assert.equal((await call('/link-token', {}, { 'x-app-key': 'wrong-key!!' })).status, 401, 'wrong key rejected');
// origin
assert.equal((await call('/link-token', {}, { 'x-app-key': 'correct-key', origin: 'https://evil.example' })).status, 403);
// preflight
const pre = await call('/sync', null, {}, 'OPTIONS');
assert.equal(pre.status, 204);
assert.equal(pre.headers.get('access-control-allow-origin'), 'https://m1c4m41.github.io');
// link token
const ok = { 'x-app-key': 'correct-key' };
let r = await call('/link-token', {}, ok);
assert.equal(r.status, 200);
assert.equal((await r.json()).link_token, 'link-sandbox-abc');
assert.equal(calls.at(-1).body.redirect_uri, env.REDIRECT_URI);
assert.equal(calls.at(-1).body.client_id, 'cid');
// exchange
r = await call('/exchange', { public_token: 'public-x' }, ok);
assert.equal((await r.json()).access_token, 'access-sandbox-1');
r = await call('/exchange', { public_token: 'bad' }, ok);
assert.equal(r.status, 400);
assert.equal((await r.json()).code, 'INVALID_PUBLIC_TOKEN');
r = await call('/exchange', {}, ok);
assert.equal(r.status, 400);
// sync: paginates, slims, merges removed
r = await call('/sync', { access_token: 'access-sandbox-1' }, ok);
const s = await r.json();
assert.deepEqual(s.added.map((t) => t.id), ['t1', 't2']);
assert.deepEqual(s.removed, ['t0']);
assert.equal(s.next_cursor, 'c2');
assert.equal(s.added[0].name, 'Whole Foods');
assert.equal(s.added[1].name, 'RAW t2');
assert.equal('account_id' in s.added[0], false, 'raw plaid field names stripped');
assert.equal(s.added[0].account, 'acc-1');
assert.equal(s.added[0].time, '2026-12-01T15:42:00Z');
assert.deepEqual(s.accounts, [{ id: 'acc-1', name: 'EveryDay Checking', mask: '1234', type: 'depository', subtype: 'checking' }]);
assert.equal(JSON.stringify(s).includes('99999'), false, 'balances never leave the worker');
// diagnose: shapes only, never values
r = await call('/diagnose', {}, ok);
const dg = await r.json();
assert.equal(dg.clientIdLength, 3);
assert.equal(dg.secretLength, 3);
assert.match(dg.clientIdFingerprint, /^[0-9a-f]{8}$/);
assert.match(dg.secretFingerprint, /^[0-9a-f]{8}$/);
assert.notEqual(dg.clientIdFingerprint, dg.secretFingerprint);
assert.equal(JSON.stringify(dg).includes('"sec"'), false, 'no secret values leaked');
assert.equal(JSON.stringify(dg).includes('"cid"'), false, 'no client id value leaked');
// no APP_KEY configured: allowed browser origin passes; no origin or bad origin does not
const noKeyEnv = { ...env, APP_KEY: undefined };
const raw = (origin) =>
  worker.fetch(
    new Request('https://w.example/link-token', {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...(origin ? { origin } : {}) },
      body: '{}',
    }),
    noKeyEnv
  );
assert.equal((await raw('https://m1c4m41.github.io')).status, 200);
assert.equal((await raw(null)).status, 401);
assert.equal((await raw('https://evil.example')).status, 403);
// unknown + method
assert.equal((await call('/nope', {}, ok)).status, 404);
assert.equal((await call('/constructor', {}, ok)).status, 404);
assert.equal((await call('/sync', null, ok, 'GET')).status, 405);
console.log('worker tests passed');
