#!/usr/bin/env bash
set -euo pipefail

source "$(dirname "$0")/config.sh"
cd "$CANALOS_REPO_ROOT"

mkdir -p data/bin
target="data/bin/ffmpeg"

if [ -n "${CANALOS_FFMPEG_PATH:-}" ] && [ -x "$CANALOS_FFMPEG_PATH" ]; then
  cp "$CANALOS_FFMPEG_PATH" "$target"
  chmod +x "$target"
  echo "ffmpeg_repo=$target"
  exit 0
fi

if [ -x "$target" ]; then
  echo "ffmpeg_repo=$target"
  exit 0
fi

bundled_path="$(
  node -e "import('ffmpeg-static').then((m)=>process.stdout.write(m.default || '')).catch(()=>process.exit(0))"
)"

if [ -n "$bundled_path" ] && [ -x "$bundled_path" ]; then
  cp "$bundled_path" "$target"
  chmod +x "$target"
  echo "ffmpeg_repo=$target"
  exit 0
fi

if command -v ffmpeg >/dev/null 2>&1; then
  cp "$(command -v ffmpeg)" "$target"
  chmod +x "$target"
  echo "ffmpeg_repo=$target"
  exit 0
fi

echo "ffmpeg_missing: nao encontrei ffmpeg-static, data/bin/ffmpeg nem ffmpeg do host" >&2
echo "impacto: backend e mix/render de audio nao sobem sem FFmpeg" >&2
echo "acao: rode pnpm install e depois bash scripts/provision-ffmpeg.sh; se ainda falhar, instale ffmpeg no WSL2 e rode este script de novo" >&2
exit 1
