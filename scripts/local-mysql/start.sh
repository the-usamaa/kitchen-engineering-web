#!/usr/bin/env bash
set -euo pipefail
source "$(dirname "$0")/common.sh"

if is_running; then echo "Local MySQL is already running on 127.0.0.1:$PORT."; exit 0; fi
"$BIN/mysqld" --defaults-file="$CNF" --daemonize >/dev/null
for _ in $(seq 1 30); do
  if is_running; then echo "Local MySQL started on 127.0.0.1:$PORT."; exit 0; fi
  sleep 1
done
echo "MySQL did not start; see $BASE/mysqld.log" >&2
exit 1
