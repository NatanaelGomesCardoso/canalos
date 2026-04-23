#!/usr/bin/env bash
set -euo pipefail

source "$(dirname "$0")/config.sh"
cd "$CANALOS_REPO_ROOT"
mkdir -p logs/dev

bash scripts/provision-ffmpeg.sh

wait_url() {
  local name="$1"
  local url="$2"
  local log_path="$3"
  local attempts="${4:-40}"

  for _ in $(seq 1 "$attempts"); do
    if curl -fsS "$url" >/dev/null 2>&1; then
      echo "${name}_ready=$url"
      return 0
    fi
    sleep 0.5
  done

  echo "${name}_failed_to_start=$url" >&2
  echo "log=$log_path" >&2
  tail -n 80 "$log_path" >&2 || true
  exit 1
}

start_service() {
  local name="$1"
  local pid_file="$2"
  local log_path="$3"
  shift 3

  if [ -f "$pid_file" ] && kill -0 "$(cat "$pid_file")" 2>/dev/null; then
    echo "${name}_already_running_pid=$(cat "$pid_file")"
    return 0
  fi

  rm -f "$pid_file"
  setsid "$@" > "$log_path" 2>&1 < /dev/null &
  echo $! > "$pid_file"
  echo "${name}_started_pid=$(cat "$pid_file")"
}

start_service server logs/dev/server.pid logs/dev/server.log env PORT="$CANALOS_SERVER_PORT" pnpm --filter @canalos/server dev
start_service web logs/dev/web.pid logs/dev/web.log env VITE_API_BASE="$CANALOS_API_BASE" VITE_PORT="$CANALOS_WEB_PORT" pnpm --filter @canalos/web dev

wait_url server "$CANALOS_API_BASE/health" logs/dev/server.log
wait_url web "$CANALOS_WEB_BASE" logs/dev/web.log

echo "server=$CANALOS_API_BASE"
echo "web=$CANALOS_WEB_BASE"
