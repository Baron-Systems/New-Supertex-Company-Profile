#!/usr/bin/env bash
# New Supertex website: production build + start.
#
#   ./start-production.sh                 pull latest update (git) -> install -> migrate DB -> build -> start on port 6873
#   ./start-production.sh --no-pull       skip the git pull and run the code as it is
#   ./start-production.sh --skip-build    start the last build without rebuilding
#   ./start-production.sh --pm2           run in the background with pm2 (auto-restart, survives reboots after `pm2 startup`)
#   ./start-production.sh --http          allow admin login over plain http (testing without HTTPS only)
#   PORT=8080 ./start-production.sh       use another port
set -euo pipefail

# Everything runs inside main(): bash reads the whole function first, so a `git pull`
# that updates this very file cannot corrupt the run in progress.
main() {
SCRIPT="$(readlink -f "$0")"
cd "$(dirname "$SCRIPT")"

PORT="${PORT:-6873}"
APP_NAME="newsupertex"
export NODE_ENV=production
export NEXT_DIST_DIR=".next-prod"   # separate from `npm run dev` (.next)

SKIP_BUILD=0; USE_PM2=0; PULL=1
for arg in "$@"; do
  case "$arg" in
    --skip-build) SKIP_BUILD=1 ;;
    --no-pull) PULL=0 ;;
    --pm2) USE_PM2=1 ;;
    --http) export INSECURE_COOKIES=1 ;;
    -h|--help) awk 'NR>1 && /^#/ {sub(/^# ?/, ""); print; next} NR>1 {exit}' "$SCRIPT"; exit 0 ;;
    *) echo "Unknown option: $arg (see --help)"; exit 1 ;;
  esac
done

step() { printf '\n\033[1;36m==> %s\033[0m\n' "$*"; }
warn() { printf '\033[1;33m[!] %s\033[0m\n' "$*"; }
fail() { printf '\033[1;31m[x] %s\033[0m\n' "$*"; exit 1; }

# --- latest update ------------------------------------------------------------
if [[ $PULL == 1 ]]; then
  step "Getting the latest update"
  if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
    warn "This folder is not a git repository, so there is nothing to pull. Running the current files."
  elif ! git rev-parse --abbrev-ref --symbolic-full-name '@{u}' >/dev/null 2>&1; then
    warn "The current branch has no remote to pull from. Running the current files."
  else
    BEFORE=$(git rev-parse HEAD)
    SELF_BEFORE=$(sha1sum "$SCRIPT" | cut -d' ' -f1)
    if git pull --ff-only; then
      AFTER=$(git rev-parse HEAD)
      if [[ "$BEFORE" == "$AFTER" ]]; then
        echo "Already up to date ($(git log -1 --format='%h %s'))."
      else
        echo "Updated: $(git log --oneline "$BEFORE..$AFTER" | wc -l) new commit(s)"
        git log --oneline "$BEFORE..$AFTER" | head -10
        SKIP_BUILD=0   # new code always needs a fresh build
        if [[ "$(sha1sum "$SCRIPT" | cut -d' ' -f1)" != "$SELF_BEFORE" ]]; then
          echo "This script was updated; restarting it."
          exec "$SCRIPT" --no-pull "$@"
        fi
      fi
    else
      warn "git pull failed (no internet, or local changes that conflict). Running the current version."
      warn "Check with: git status"
    fi
  fi
fi

# --- checks -------------------------------------------------------------------
step "Checking requirements"
command -v node >/dev/null || fail "Node.js is not installed (version 20 LTS or newer is recommended)."
NODE_MAJOR=$(node -p 'process.versions.node.split(".")[0]')
NODE_MINOR=$(node -p 'process.versions.node.split(".")[1]')
if (( NODE_MAJOR < 18 || (NODE_MAJOR == 18 && NODE_MINOR < 18) )); then fail "Node $(node -v) is too old. Install Node 20 LTS or newer."; fi
(( NODE_MAJOR < 20 )) && warn "Node $(node -v) works, but Node 20 LTS or newer is recommended for production."

[[ -f .env ]] || fail ".env is missing. Copy .env.example to .env and fill in the values (see DEPLOY.md)."
set -a; source .env; set +a
[[ -n "${ADMIN_PASSWORD_HASH:-}" ]] || fail "ADMIN_PASSWORD_HASH is empty in .env. Run: npm run hash-password -- \"strong-password\""
(( ${#SESSION_SECRET} >= 32 )) || fail "SESSION_SECRET in .env must be 32+ characters. Generate one: openssl rand -base64 48"

if command -v ss >/dev/null && ss -ltn "( sport = :$PORT )" | grep -q LISTEN; then
  if [[ $USE_PM2 == 1 ]] && command -v pm2 >/dev/null && pm2 describe "$APP_NAME" >/dev/null 2>&1; then
    : # our own pm2 process: it is restarted below
  else
    fail "Port $PORT is already in use. Stop that process or run: PORT=<other> $0"
  fi
fi

# --- install, database, build --------------------------------------------------
if [[ ! -d node_modules ]] || [[ package-lock.json -nt node_modules/.package-lock.json ]]; then
  step "Installing dependencies"
  npm ci --no-audit --no-fund
fi

# Warn if the admin password is still the test one.
if node -e 'const b=require("bcryptjs");process.exit(b.compareSync("TestPassword123",Buffer.from(process.env.ADMIN_PASSWORD_HASH,"base64").toString())?0:1)' 2>/dev/null; then
  warn "The admin password is still the TEST password. Change it before going live:"
  warn "  npm run hash-password -- \"strong-password\"   then put the result in .env"
fi

step "Updating the database"
mkdir -p data uploads
npx prisma migrate deploy

if [[ $SKIP_BUILD == 0 ]]; then
  step "Building (this takes a minute)"
  npm run build
elif [[ ! -f "$NEXT_DIST_DIR/BUILD_ID" ]]; then
  fail "No build found. Run without --skip-build first."
fi

# --- start ----------------------------------------------------------------------
if [[ $USE_PM2 == 1 ]]; then
  command -v pm2 >/dev/null || fail "pm2 is not installed. Install it with: npm i -g pm2"
  step "Starting with pm2 as \"$APP_NAME\" on port $PORT"
  pm2 delete "$APP_NAME" >/dev/null 2>&1 || true
  PORT="$PORT" pm2 start npx --name "$APP_NAME" --cwd "$PWD" -- next start -p "$PORT"
  pm2 save >/dev/null
  echo
  echo "Running in the background:  http://localhost:$PORT"
  echo "  status: pm2 status    logs: pm2 logs $APP_NAME    stop: pm2 stop $APP_NAME"
  echo "  start automatically after a reboot (once): pm2 startup   (then run the command it prints)"
else
  step "Starting on http://localhost:$PORT   (Ctrl+C to stop)"
  exec npx next start -p "$PORT"
fi
}

main "$@"
