#!/usr/bin/env bash
# Runs scripts/watch-affiliate-admin.ts against the live Watch affiliate ledger.
# Install: install -m 0755 ops/watch-affiliate-admin.sh /usr/local/bin/beacon-watch-affiliate-admin
set -euo pipefail
ENV_FILE="${BEACON_ENV_FILE:-/var/www/beacon-momentum-www/.env.production}"
REPO_ROOT="$(pm2 jlist | node -e 'let r="";process.stdin.on("data",c=>r+=c).on("end",()=>{const a=JSON.parse(r).find(x=>x.name==="beacon-momentum-www");const e=(a&&a.pm2_env.env)||{};process.stdout.write(e.BEACON_REPO_ROOT||(a&&a.pm2_env.BEACON_REPO_ROOT)||"")})')"
[[ -n "$REPO_ROOT" && -f "$REPO_ROOT/scripts/watch-affiliate-admin.ts" ]] || { echo "ERROR: active release with scripts/watch-affiliate-admin.ts not found" >&2; exit 1; }
set -a
# shellcheck source=/dev/null
source "$ENV_FILE"
set +a
cd /root
exec "$REPO_ROOT/node_modules/.bin/tsx" "$REPO_ROOT/scripts/watch-affiliate-admin.ts" "$@"
