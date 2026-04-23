#!/usr/bin/env bash
set -euo pipefail

source "$(dirname "$0")/config.sh"
cd "$CANALOS_REPO_ROOT"

for pid_file in logs/dev/server.pid logs/dev/web.pid; do
  if [ -f "$pid_file" ]; then
    pid="$(cat "$pid_file")"
    if kill -0 "$pid" 2>/dev/null; then
      pkill -TERM -P "$pid" 2>/dev/null || true
      kill "$pid"
      sleep 1
      if kill -0 "$pid" 2>/dev/null; then
        kill -KILL "$pid" 2>/dev/null || true
      fi
    fi
    rm -f "$pid_file"
  fi
done

echo "dev_processes_stopped"
