#!/bin/bash
# Reads your Plaid client_id and SANDBOX secret once, checks them against Plaid,
# and only if Plaid accepts them stores those exact values in Cloudflare.
# Nothing is written to disk or printed.
cd "$(dirname "$0")" || exit 1

printf 'Plaid client_id: '
read -r C
printf 'Plaid SANDBOX secret (hidden): '
read -rs S
echo
C=$(printf '%s' "$C" | tr -d '[:space:]')
S=$(printf '%s' "$S" | tr -d '[:space:]')
echo "client_id is ${#C} characters, secret is ${#S} characters (expect about 24 and 30)."

R=$(curl -s https://sandbox.plaid.com/link/token/create -H 'Content-Type: application/json' \
  -d "{\"client_id\":\"$C\",\"secret\":\"$S\",\"client_name\":\"t\",\"language\":\"en\",\"country_codes\":[\"US\"],\"user\":{\"client_user_id\":\"t\"},\"products\":[\"transactions\"]}")

case "$R" in
  *link_token*)
    echo "Plaid accepted these keys. Saving to Cloudflare..."
    printf '%s' "$C" | npx wrangler secret put PLAID_CLIENT_ID && \
    printf '%s' "$S" | npx wrangler secret put PLAID_SECRET && \
    echo "DONE: both keys saved. Go back to the app and tap Connect a bank."
    ;;
  *)
    echo "Plaid REJECTED these keys, so nothing was saved."
    echo "Re-copy them from Plaid > Developers > Keys (use the Sandbox secret) and run this again."
    echo "$R" | grep -o '"error_code":"[A-Z_]*"'
    ;;
esac
unset C S R
