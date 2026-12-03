#!/bin/sh
# Builds the PWA and publishes dist/ to the gh-pages branch of origin.
set -e
cd "$(dirname "$0")/.."
npm run build:web
REMOTE=$(git remote get-url origin)
cd dist
rm -rf .git
git init -q -b gh-pages
git add -A
git commit -q -m "Deploy web build"
git push -f "$REMOTE" gh-pages
rm -rf .git
