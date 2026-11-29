#!/usr/bin/env bash
# New Supertex website: one command to set up, update and run the production site.
#
#   ./start-production.sh                 pull latest update -> install -> first-time setup (.env) -> migrate DB
#                                         -> build -> run in the background with pm2 on port 6873
#                                         (auto-restarts on crash and after a server reboot)
#   ./start-production.sh --foreground    run in this terminal instead of pm2 (Ctrl+C to stop)
#   ./start-production.sh --no-pull       skip the git pull and run the code as it is
#   ./start-production.sh --skip-build    start the last build without rebuilding
#   ./start-production.sh --http          allow admin login over plain http (testing without HTTPS only)
#   PORT=8080 ./start-production.sh       use another port
#   ADMIN_PASSWORD='...' ./start-production.sh   set the admin password without being asked (first setup only)
set -euo pipefail

# Everything runs inside main(): bash reads the whole function first, so a `git pull`
# that updates this very file cannot corrupt the run in progress.
main() {
SCRIPT="$(readlink -f "$0")"
cd "$(dirname "$SCRIPT")"

PORT="${PORT:-6873}"
APP_NAME="newsupertex"
export NEXT_DIST_DIR=".next-prod"   # separate from `npm run dev` (.next)

SKIP_BUILD=0; USE_PM2=1; PULL=1
for arg in "$@"; do
  case "$arg" in
    --skip-build) SKIP_BUILD=1 ;;
    --no-pull) PULL=0 ;;
    --foreground) USE_PM2=0 ;;
    --pm2) USE_PM2=1 ;;
    --http) export INSECURE_COOKIES=1 ;;
    -h|--help) awk 'NR>1 && /^#/ {sub(/^# ?/, ""); print; next} NR>1 {exit}' "$SCRIPT"; exit 0 ;;
    *) echo "Unknown option: $arg (see --help)"; exit 1 ;;
  esac
done

step() { printf '\n\033[1;36m==> %s\033[0m\n' "$*"; }
warn() { printf '\033[1;33m[!] %s\033[0m\n' "$*"; }
ok()   { printf '\033[1;32m[ok] %s\033[0m\n' "$*"; }
fail() { printf '\033[1;31m[x] %s\033[0m\n' "$*"; exit 1; }

# --- 1. latest update ------------------------------------------------------------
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
        echo "Current version: $(git log -1 --format='%h %s')"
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

# --- 2. Node.js and dependencies -------------------------------------------------
step "Checking Node.js"
command -v node >/dev/null || fail "Node.js is not installed. Install Node 20 LTS: https://nodejs.org (or: curl -fsSL https://deb.nodesource.com/setup_20.x | bash - && apt install -y nodejs)"
NODE_MAJOR=$(node -p 'process.versions.node.split(".")[0]')
NODE_MINOR=$(node -p 'process.versions.node.split(".")[1]')
if (( NODE_MAJOR < 18 || (NODE_MAJOR == 18 && NODE_MINOR < 18) )); then fail "Node $(node -v) is too old. Install Node 20 LTS or newer."; fi
if (( NODE_MAJOR < 20 )); then warn "Node $(node -v) works, but Node 20 LTS or newer is recommended."; else ok "Node $(node -v)"; fi

# Build tools (tailwindcss, typescript, prisma...) are devDependencies: always install them,
# even when NODE_ENV=production is set in the environment. Reinstall if anything is missing.
unset NODE_ENV
export PRISMA_HIDE_UPDATE_MESSAGE=1
if [[ ! -d node_modules ]] || [[ package-lock.json -nt node_modules/.package-lock.json ]] \
   || ! npm ls --include=dev --depth=0 >/dev/null 2>&1; then
  step "Installing dependencies"
  npm ci --include=dev --no-audit --no-fund --loglevel=error
fi

# --- 3. settings (.env): created automatically on the first run ------------------
step "Checking settings (.env)"
if [[ ! -f .env ]]; then
  if [[ -f .env.example ]]; then cp .env.example .env; else : > .env; fi
  chmod 600 .env
  ok "Created .env"
fi

# Reads/writes one KEY="value" line in .env (value is passed through the environment, never through the shell).
env_get() { node -e 'const fs=require("fs");const m=fs.readFileSync(".env","utf8").match(new RegExp("^"+process.argv[1]+"=\"?([^\"\\n]*)\"?","m"));process.stdout.write(m?m[1]:"")' "$1"; }
env_set() { KEY="$1" VAL="$2" node -e '
  const fs=require("fs");const {KEY,VAL}=process.env;let s=fs.readFileSync(".env","utf8");const line=KEY+"=\""+VAL+"\"";
  const re=new RegExp("^"+KEY+"=.*$","m");s=re.test(s)?s.replace(re,()=>line):(s&&!s.endsWith("\n")?s+"\n":s)+line+"\n";fs.writeFileSync(".env",s,{mode:0o600});'; }

[[ -n "$(env_get DATABASE_URL)" ]] || env_set DATABASE_URL "file:../data/supertex.db"
[[ -n "$(env_get ADMIN_USER)" ]]   || env_set ADMIN_USER "admin"
[[ -n "$(env_get SITE_URL)" ]]     || env_set SITE_URL "https://www.newsupertex.ps"

if (( $(env_get SESSION_SECRET | wc -c) < 32 )); then
  env_set SESSION_SECRET "$(node -e 'process.stdout.write(require("crypto").randomBytes(48).toString("base64"))')"
  ok "Generated a new SESSION_SECRET"
fi

if [[ -z "$(env_get ADMIN_PASSWORD_HASH)" ]]; then
  PASS="${ADMIN_PASSWORD:-}"
  if [[ -z "$PASS" && -t 0 ]]; then
    echo "Choose the admin password (at least 10 characters). Username: $(env_get ADMIN_USER)"
    while true; do
      read -r -s -p "Admin password: " PASS; echo
      read -r -s -p "Repeat password: " PASS2; echo
      if (( ${#PASS} < 10 )); then warn "Too short: use at least 10 characters."; continue; fi
      [[ "$PASS" == "$PASS2" ]] && break
      warn "The two passwords do not match. Try again."
    done
  elif [[ -z "$PASS" ]]; then
    PASS=$(node -e 'process.stdout.write(require("crypto").randomBytes(12).toString("base64url"))')
    warn "No terminal to ask for a password, so one was generated. Write it down now:"
    printf '\n      Username: %s\n      Password: %s\n\n' "$(env_get ADMIN_USER)" "$PASS"
  fi
  (( ${#PASS} >= 10 )) || fail "The admin password must be at least 10 characters."
  HASH=$(PASS="$PASS" node -e 'const b=require("bcryptjs");process.stdout.write(Buffer.from(b.hashSync(process.env.PASS,12)).toString("base64"))')
  env_set ADMIN_PASSWORD_HASH "$HASH"
  unset PASS PASS2
  ok "Admin password saved (only its hash is stored in .env)"
fi

set -a; source .env; set +a
export NODE_ENV=production
if node -e 'const b=require("bcryptjs");process.exit(b.compareSync("TestPassword123",Buffer.from(process.env.ADMIN_PASSWORD_HASH,"base64").toString())?0:1)' 2>/dev/null; then
  warn "The admin password is still the TEST password. To change it: remove the ADMIN_PASSWORD_HASH line from .env and run this script again."
fi
ok "Settings ready"

# --- 4. database ------------------------------------------------------------------
step "Updating the database"
mkdir -p data uploads
npx prisma migrate deploy

# --- 5. build ---------------------------------------------------------------------
if [[ $SKIP_BUILD == 0 ]]; then
  step "Building (this takes a minute)"
  npm run build
elif [[ ! -f "$NEXT_DIST_DIR/BUILD_ID" ]]; then
  fail "No build found. Run without --skip-build first."
fi

# --- 6. start ---------------------------------------------------------------------
port_busy() { command -v ss >/dev/null && ss -ltn "( sport = :$PORT )" | grep -q LISTEN; }

if [[ $USE_PM2 == 1 ]] && ! command -v pm2 >/dev/null; then
  step "Installing pm2 (keeps the site running in the background)"
  if ! npm i -g pm2 --no-audit --no-fund; then
    warn "Could not install pm2 (try: sudo npm i -g pm2). Running in the foreground instead."
    USE_PM2=0
  fi
fi

if [[ $USE_PM2 == 1 ]]; then
  step "Starting \"$APP_NAME\" with pm2 on port $PORT"
  pm2 delete "$APP_NAME" >/dev/null 2>&1 || true
  sleep 1
  port_busy && fail "Port $PORT is used by another program. Stop it or run: PORT=<other> $0"
  pm2 start npx --name "$APP_NAME" --cwd "$PWD" -- next start -p "$PORT" >/dev/null
  pm2 save >/dev/null

  # Start automatically after a server reboot (set up once).
  if command -v systemctl >/dev/null && ! systemctl is-enabled "pm2-$(id -un)" >/dev/null 2>&1; then
    if [[ $(id -u) == 0 ]]; then
      pm2 startup systemd -u root --hp "$HOME" >/dev/null && ok "Enabled start on boot"
    else
      warn "To start the site automatically after a reboot, run once:"
      pm2 startup systemd | grep -E '^sudo ' || true
    fi
  fi

  # Wait until the site answers.
  for _ in $(seq 1 30); do
    if curl -fsS -o /dev/null "http://127.0.0.1:$PORT/ar" 2>/dev/null; then break; fi
    sleep 1
  done
  if curl -fsS -o /dev/null "http://127.0.0.1:$PORT/ar" 2>/dev/null; then
    ok "The site is running"
  else
    pm2 logs "$APP_NAME" --lines 30 --nostream || true
    fail "The site did not start. See the log above (or: pm2 logs $APP_NAME)."
  fi

  IP=$(hostname -I 2>/dev/null | awk '{print $1}')
  echo
  echo "  Site:   http://localhost:$PORT${IP:+    http://$IP:$PORT}"
  echo "  Admin:  http://localhost:$PORT/admin${IP:+    http://$IP:$PORT/admin}"
  echo
  echo "  status: pm2 status    logs: pm2 logs $APP_NAME    restart: pm2 restart $APP_NAME    stop: pm2 stop $APP_NAME"
  if [[ -z "${INSECURE_COOKIES:-}" ]]; then
    echo "  Note: admin login needs HTTPS (domain + nginx + certbot, see DEPLOY.md) or localhost."
    echo "        To log in over http://IP:$PORT for testing, run: $0 --http"
  fi
else
  port_busy && fail "Port $PORT is already in use. Stop that process or run: PORT=<other> $0"
  step "Starting on http://localhost:$PORT   (Ctrl+C to stop)"
  exec npx next start -p "$PORT"
fi
}

main "$@"
