#!/usr/bin/env bash
set -euo pipefail
source "$(dirname "$0")/common.sh"

if ! is_running; then echo "Local MySQL is not running."; exit 0; fi
"$BIN/mysqladmin" --defaults-file="$CNF" -uroot shutdown
echo "Local MySQL stopped."
