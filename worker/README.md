# Sync worker (Plaid proxy)

A tiny Cloudflare Worker that keeps the Plaid secret off your phone and the public web app.
It stores nothing: it forwards three calls (`/link-token`, `/exchange`, `/sync`) to Plaid.

## One-time setup

1. Create free accounts: Plaid (dashboard.plaid.com) and Cloudflare (dash.cloudflare.com).
2. In Plaid: Developers > Keys. Copy your `client_id` and the **Sandbox** secret.
3. Log in to Cloudflare from this folder:
   ```
   cd worker && npx wrangler login
   ```
4. Store the secrets (you will be prompted to paste each one; they never go in a file or in git):
   ```
   npx wrangler secret put PLAID_CLIENT_ID
   npx wrangler secret put PLAID_SECRET
   npx wrangler secret put APP_KEY      # make up a long random string; you'll type it into the app once
   ```
5. Deploy: `npx wrangler deploy` — it prints your worker address (`https://doughy-sync.<you>.workers.dev`).
6. In the app: Import tab > Bank sync. Paste that address and your APP_KEY, then Connect a bank.

## Sandbox first

With `PLAID_ENV = "sandbox"` Plaid uses fake banks. In Link choose "First Platypus Bank" and sign in with
`user_good` / `pass_good`. Nothing real is touched.

## Going live with real accounts

1. In the Plaid dashboard confirm you have Production access (Trial plan is fine) and add
   `https://m1c4m41.github.io/doughy/` under Developers > API > Allowed redirect URIs.
2. In `wrangler.toml` set `PLAID_ENV = "production"` and `REDIRECT_URI = "https://m1c4m41.github.io/doughy/"`.
3. Store the Production secret: `bash worker/set-plaid-keys.sh production` (tests it with Plaid first).
4. `npx wrangler deploy`.
To go back to fake banks, reverse steps 2-3 (`bash worker/set-plaid-keys.sh` uses Sandbox). Banks that log you in on their own site (Chase, etc.) also need `REDIRECT_URI` set to
`https://m1c4m41.github.io/doughy/` here AND added under Plaid dashboard > Developers > API > Allowed redirect URIs.

## Tests

`node worker/test.mjs` runs the worker against a mocked Plaid (no keys needed).
