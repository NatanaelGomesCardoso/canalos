#!/usr/bin/env bash
set -euo pipefail

cd /home/natan/code/canalos

for pid_file in logs/dev/server.pid logs/dev/web.pid; do
  if [ -f "$pid_file" ]; then
    pid="$(cat "$pid_file")"
    if kill -0 "$pid" 2>/dev/null; then
      kill "$pid"
    fi
    rm -f "$pid_file"
  fi
done

echo "dev_processes_stopped"
