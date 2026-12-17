#!/usr/bin/env bash
# Runs scripts/home-lab-admin.ts against the live Home-Lab ledger on the hub.
# Install: install -m 0755 ops/home-lab-admin.sh /usr/local/bin/beacon-home-lab-admin
set -euo pipefail
ENV_FILE="${BEACON_ENV_FILE:-/var/www/beacon-momentum-www/.env.production}"
REPO_ROOT="$(pm2 jlist | node -e 'let r="";process.stdin.on("data",c=>r+=c).on("end",()=>{const a=JSON.parse(r).find(x=>x.name==="beacon-momentum-www");const e=(a&&a.pm2_env.env)||{};process.stdout.write(e.BEACON_REPO_ROOT||(a&&a.pm2_env.BEACON_REPO_ROOT)||"")})')"
[[ -n "$REPO_ROOT" && -f "$REPO_ROOT/scripts/home-lab-admin.ts" ]] || { echo "ERROR: active release with scripts/home-lab-admin.ts not found" >&2; exit 1; }
set -a
# shellcheck source=/dev/null
source "$ENV_FILE"
set +a
cd /root
exec "$REPO_ROOT/node_modules/.bin/tsx" "$REPO_ROOT/scripts/home-lab-admin.ts" "$@"
