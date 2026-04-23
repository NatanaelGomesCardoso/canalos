#!/usr/bin/env bash
set -euo pipefail

source "$(dirname "$0")/config.sh"
cd "$CANALOS_REPO_ROOT"

printf 'node=%s\n' "$(node --version)"
printf 'npm=%s\n' "$(npm --version)"
printf 'pnpm=%s\n' "$(pnpm --version)"
printf 'python3=%s\n' "$(python3 --version)"
printf 'git=%s\n' "$(git --version)"
printf 'codex=%s\n' "$(if command -v codex >/dev/null 2>&1; then codex --version; else echo MISSING; fi)"
printf 'venv_python=%s\n' "$(if [ -x .venv/bin/python ]; then .venv/bin/python --version; else echo MISSING; fi)"
printf 'ffmpeg_host=%s\n' "$(if command -v ffmpeg >/dev/null 2>&1; then ffmpeg -version | head -n 1; else echo MISSING; fi)"
printf 'ffmpeg_repo=%s\n' "$(if [ -x data/bin/ffmpeg ]; then data/bin/ffmpeg -version | head -n 1; else echo MISSING; fi)"
printf 'ports=%s\n' "server:$CANALOS_SERVER_PORT web:$CANALOS_WEB_PORT"
printf 'sqlite_node=%s\n' "$(node -e "import('node:sqlite').then(()=>console.log('OK')).catch(()=>process.exit(1))")"
printf 'disk_root=%s\n' "$(df -h /home | awk 'NR==2 {print $4}')"
