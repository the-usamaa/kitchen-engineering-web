# Shared paths for the local MySQL scripts. Everything lives in ./.local-mysql (gitignored).
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
BASE="$ROOT/.local-mysql"
BIN="$BASE/mysql/bin"
CNF="$BASE/my.cnf"
PORT="${LOCAL_MYSQL_PORT:-3306}"

if [ ! -x "$BIN/mysqld" ]; then
  echo "MySQL is not installed in $BASE/mysql. See docs/06 → Local database." >&2
  exit 1
fi

is_running() {
  "$BIN/mysqladmin" --defaults-file="$CNF" -uroot ping >/dev/null 2>&1
}
