#!/usr/bin/env bash
# One safe command for shipping a change to staging or production (docs/06, "Updating a live site").
#
#   npm run release -- staging            checks, push, DB backup, migrate, zip
#   npm run release -- production
#   add --no-db to skip the backup and migration (code-only change, no schema change)
#
# What it never does: reset or seed the database, import content, or touch the media folder.
# Code ships in the zip; the database only ever gets additive migrations; content is edited
# in the dashboard on the live site. Everything it needs from your Mac is read from
#   .env.staging.local     STAGING_DB_NAME / _USER / _PASSWORD
#   .env.production.local  PRODUCTION_DB_NAME / _USER / _PASSWORD
# and HOSTINGER_DB_HOST (default srv1980.hstgr.io). Your IP must be allowed in hPanel →
# Databases → Remote MySQL for the run, and removed afterwards.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
cd "$ROOT"

ENV_NAME="${1:-}"
case "$ENV_NAME" in staging | production) ;; *) echo "usage: npm run release -- <staging|production> [--no-db]" >&2; exit 2 ;; esac
SKIP_DB=0; [ "${2:-}" = "--no-db" ] && SKIP_DB=1
PREFIX="$(echo "$ENV_NAME" | tr a-z A-Z)"

step() { printf '\n==> %s\n' "$1"; }

step "Preflight"
[ "$(git rev-parse --abbrev-ref HEAD)" = "main" ] || { echo "Switch to main first." >&2; exit 1; }
[ -z "$(git status --porcelain)" ] || { echo "Uncommitted changes: commit them first (the zip is built from the last commit)." >&2; git status --short; exit 1; }

step "Checks (types, lint, tests)"
npx tsc --noEmit
npx eslint src
npx vitest run

step "Push to GitHub"
git push origin main

if [ "$SKIP_DB" -eq 0 ]; then
  FILE=".env.${ENV_NAME}.local"
  [ -f "$FILE" ] || { echo "Missing $FILE" >&2; exit 1; }
  set -a; . "./$FILE"; set +a
  NAME_VAR="${PREFIX}_DB_NAME"; USER_VAR="${PREFIX}_DB_USER"; PASS_VAR="${PREFIX}_DB_PASSWORD"
  HOST="${HOSTINGER_DB_HOST:-srv1980.hstgr.io}"
  ENCODED="$(python3 -c 'import sys,urllib.parse as u;print(u.quote(sys.argv[1],safe=""))' "${!PASS_VAR}")"
  export DATABASE_URL="mysql://${!USER_VAR}:${ENCODED}@${HOST}:3306/${!NAME_VAR}"

  step "Backup the ${ENV_NAME} database (before any change)"
  MYSQLDUMP="$ROOT/.local-mysql/mysql/bin/mysqldump"; [ -x "$MYSQLDUMP" ] || MYSQLDUMP="$(command -v mysqldump)"
  mkdir -p deploy/backups
  BACKUP="deploy/backups/${ENV_NAME}-$(date +%Y%m%d-%H%M%S).sql"
  MYSQL_PWD="${!PASS_VAR}" "$MYSQLDUMP" -h "$HOST" -P 3306 -u "${!USER_VAR}" --single-transaction --no-tablespaces --column-statistics=0 "${!NAME_VAR}" > "$BACKUP"
  echo "saved $BACKUP ($(wc -c < "$BACKUP" | tr -d ' ') bytes). Restore = import this file into the same database."

  step "Apply pending migrations (additive only)"
  npm run -s db:migrate
fi

step "Build the archive"
npm run -s deploy:zip

cat <<MSG

Done on the Mac. Remaining, on Hostinger (${ENV_NAME}):
  1. Upload deploy/ke-app.zip to the website's public_html (File Manager), don't extract it.
  2. Start the build: Node 24, Next.js, build script "build", npm, archive path ke-app.zip.
  3. Open the site and the admin; check the pages that changed.
  4. Remove your IP from Remote MySQL.
Media and database are untouched by this step: uploads live in MEDIA_DIR, data in MariaDB.
MSG
