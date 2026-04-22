#!/usr/bin/env bash
set -euo pipefail

voice_path="${1:-/home/natan/code/canalos/output/test/piper-pt-short.wav}"

curl -sS \
  -X POST \
  -H 'content-type: application/json' \
  -d "{\"voicePath\":\"${voice_path}\"}" \
  http://127.0.0.1:4311/audio/mix-test
