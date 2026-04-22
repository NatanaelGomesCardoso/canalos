#!/usr/bin/env bash
set -euo pipefail

cd /home/natan/code/canalos

printf 'node=%s\n' "$(node --version)"
printf 'npm=%s\n' "$(npm --version)"
printf 'pnpm=%s\n' "$(pnpm --version)"
printf 'python3=%s\n' "$(python3 --version)"
printf 'git=%s\n' "$(git --version)"
printf 'codex=%s\n' "$(codex --version)"
printf 'venv_python=%s\n' "$(if [ -x .venv/bin/python ]; then .venv/bin/python --version; else echo MISSING; fi)"
printf 'ffmpeg_host=%s\n' "$(if command -v ffmpeg >/dev/null 2>&1; then ffmpeg -version | head -n 1; else echo MISSING; fi)"
printf 'ffmpeg_repo=%s\n' "$(if [ -x data/bin/ffmpeg ]; then data/bin/ffmpeg -version | head -n 1; else echo MISSING; fi)"
printf 'sqlite_node=%s\n' "$(node -e "import('node:sqlite').then(()=>console.log('OK'))")"
printf 'disk_root=%s\n' "$(df -h /home | awk 'NR==2 {print $4}')"
