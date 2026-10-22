#!/usr/bin/env bash
# One-time: creates the data directory, then the app user and databases.
# Writes DATABASE_URL and TEST_DATABASE_URL into .env.local (password never printed).
set -euo pipefail
source "$(dirname "$0")/common.sh"

if [ ! -f "$CNF" ]; then
  cat >"$CNF" <<CNF
[client]
socket=$BASE/mysql.sock
port=$PORT
host=127.0.0.1

[mysqld]
basedir=$BASE/mysql
datadir=$BASE/data
socket=$BASE/mysql.sock
pid-file=$BASE/mysqld.pid
log-error=$BASE/mysqld.log
port=$PORT
bind-address=127.0.0.1
mysqlx=OFF
character-set-server=utf8mb4
default-time-zone=+00:00
CNF
fi

if [ ! -d "$BASE/data" ]; then
  echo "Initialising data directory…"
  # Root has no password but only listens on 127.0.0.1 and the local socket.
  "$BIN/mysqld" --defaults-file="$CNF" --initialize-insecure
fi

"$(dirname "$0")/start.sh"

ENV_FILE="$ROOT/.env.local"
touch "$ENV_FILE"
if grep -q '^DATABASE_URL=' "$ENV_FILE"; then
  echo "DATABASE_URL already set in .env.local; leaving users and databases as they are."
  exit 0
fi

PASSWORD="$(openssl rand -hex 24)"
"$BIN/mysql" --defaults-file="$CNF" -uroot <<SQL
CREATE DATABASE IF NOT EXISTS kitchen_engineering CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'ke'@'127.0.0.1' IDENTIFIED BY '$PASSWORD';
CREATE USER IF NOT EXISTS 'ke'@'localhost' IDENTIFIED BY '$PASSWORD';
GRANT ALL ON kitchen_engineering.* TO 'ke'@'127.0.0.1', 'ke'@'localhost';
-- Tests create and drop throwaway ke_test_* databases.
GRANT ALL ON \`ke\\_test\\_%\`.* TO 'ke'@'127.0.0.1', 'ke'@'localhost';
SQL

{
  echo ""
  echo "# Local MySQL (scripts/local-mysql)."
  echo "DATABASE_URL=mysql://ke:$PASSWORD@127.0.0.1:$PORT/kitchen_engineering"
  echo "TEST_DATABASE_URL=mysql://ke:$PASSWORD@127.0.0.1:$PORT/"
} >>"$ENV_FILE"
echo "Created user 'ke' and database kitchen_engineering; DATABASE_URL and TEST_DATABASE_URL added to .env.local."
