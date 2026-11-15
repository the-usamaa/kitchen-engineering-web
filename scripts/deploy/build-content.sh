#!/usr/bin/env bash
# Packages the launch content for Hostinger (docs/06, "Launch content"):
#   deploy/ke-data.sql   INSERTs for settings, pages, media, categories, products (no schema, no users)
#   deploy/ke-media.zip  the media folder (originals + WebP sizes) for MEDIA_DIR
# Source: the local database and ./.uploads created by `npm run db:launch`.
# Data-only on purpose: the schema is created on Hostinger by `npm run db:migrate` (MariaDB DDL);
# a MySQL schema dump would carry MySQL-only collations (docs/06). Admin users are never exported:
# create them with `npm run admin:create` against the target database.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
OUT="$ROOT/deploy"
MYSQLDUMP="$ROOT/.local-mysql/mysql/bin/mysqldump"
[ -x "$MYSQLDUMP" ] || MYSQLDUMP="$(command -v mysqldump)"

set -a; . "$ROOT/.env.local"; set +a
read -r HOST PORT USER PASS DB < <(python3 - <<'PY'
import os, urllib.parse as u
p = u.urlparse(os.environ["DATABASE_URL"])
print(p.hostname, p.port or 3306, p.username, u.unquote(p.password or ""), p.path[1:])
PY
)
case "$HOST" in 127.0.0.1|localhost) ;; *) echo "refusing: DATABASE_URL is not local" >&2; exit 1;; esac
[ -d "$ROOT/.uploads/media" ] || { echo "no .uploads/media: run npm run db:launch first" >&2; exit 1; }

mkdir -p "$OUT"
{
  echo "-- Kitchen Engineering launch content. Import after \`npm run db:migrate\` on an empty database."
  echo "SET NAMES utf8mb4; SET FOREIGN_KEY_CHECKS=0;"
  MYSQL_PWD="$PASS" "$MYSQLDUMP" -h "$HOST" -P "$PORT" -u "$USER" \
    --no-create-info --complete-insert --skip-triggers --skip-add-locks --skip-comments \
    --no-tablespaces --skip-set-charset --column-statistics=0 --order-by-primary \
    "$DB" settings pages media product_categories products product_extra_categories \
    | grep -v '^/\*![0-9]* .*\*/;$'
  echo "SET FOREIGN_KEY_CHECKS=1;"
} > "$OUT/ke-data.sql"

rm -f "$OUT/ke-media.zip"
(cd "$ROOT/.uploads" && zip -qrX "$OUT/ke-media.zip" media -x '*.DS_Store')

echo "ke-data.sql   $(wc -c < "$OUT/ke-data.sql") bytes, $(grep -c '^INSERT' "$OUT/ke-data.sql") INSERT statements"
echo "ke-media.zip  $(unzip -Z1 "$OUT/ke-media.zip" | grep -vc '/$') files, $(du -h "$OUT/ke-media.zip" | cut -f1)"
if grep -qiE 'password|argon|users' "$OUT/ke-data.sql"; then echo "FAIL  data dump mentions users/passwords" >&2; exit 1; fi
