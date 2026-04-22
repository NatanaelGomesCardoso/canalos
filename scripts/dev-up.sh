#!/usr/bin/env bash
set -euo pipefail

cd /home/natan/code/canalos
mkdir -p logs/dev

if [ -f logs/dev/server.pid ] && kill -0 "$(cat logs/dev/server.pid)" 2>/dev/null; then
  echo "server_already_running"
else
  nohup pnpm --filter @canalos/server dev > logs/dev/server.log 2>&1 &
  echo $! > logs/dev/server.pid
fi

if [ -f logs/dev/web.pid ] && kill -0 "$(cat logs/dev/web.pid)" 2>/dev/null; then
  echo "web_already_running"
else
  nohup pnpm --filter @canalos/web dev > logs/dev/web.log 2>&1 &
  echo $! > logs/dev/web.pid
fi

sleep 4
echo "server=http://127.0.0.1:4311"
echo "web=http://127.0.0.1:4178"
