#!/bin/bash
# Reads your Plaid client_id and secret once, checks them against Plaid, and only if Plaid
# accepts them stores those exact values in Cloudflare. Nothing is written to disk or printed.
#
#   bash worker/set-plaid-keys.sh              # Sandbox keys (fake banks)
#   bash worker/set-plaid-keys.sh production   # Production keys (real banks)
#
# The mode you check here must match PLAID_ENV in wrangler.toml, or Plaid will reject the keys.
cd "$(dirname "$0")" || exit 1

MODE="${1:-sandbox}"
case "$MODE" in
  sandbox) HOST="https://sandbox.plaid.com"; LABEL="SANDBOX" ;;
  production) HOST="https://production.plaid.com"; LABEL="PRODUCTION" ;;
  *) echo "Usage: bash set-plaid-keys.sh [sandbox|production]"; exit 1 ;;
esac

printf 'Plaid client_id: '
read -r C
printf 'Plaid %s secret (hidden): ' "$LABEL"
read -rs S
echo
C=$(printf '%s' "$C" | tr -d '[:space:]')
S=$(printf '%s' "$S" | tr -d '[:space:]')
echo "client_id is ${#C} characters, secret is ${#S} characters (expect about 24 and 30)."

R=$(curl -s "$HOST/link/token/create" -H 'Content-Type: application/json' \
  -d "{\"client_id\":\"$C\",\"secret\":\"$S\",\"client_name\":\"t\",\"language\":\"en\",\"country_codes\":[\"US\"],\"user\":{\"client_user_id\":\"t\"},\"products\":[\"transactions\"]}")

case "$R" in
  *link_token*)
    echo "Plaid accepted these $LABEL keys. Saving to Cloudflare..."
    printf '%s' "$C" | npx wrangler secret put PLAID_CLIENT_ID && \
    printf '%s' "$S" | npx wrangler secret put PLAID_SECRET && \
    echo "DONE: both keys saved. PLAID_ENV in wrangler.toml must be \"$MODE\"; deploy if you just changed it."
    ;;
  *)
    echo "Plaid REJECTED these keys on $LABEL, so nothing was saved."
    echo "Re-copy them from Plaid > Developers > Keys (the $LABEL secret) and run this again."
    echo "$R" | grep -o '"error_code":"[A-Z_]*"'
    ;;
esac
unset C S R
