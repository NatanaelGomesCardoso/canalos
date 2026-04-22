#!/usr/bin/env bash
set -euo pipefail

audio_path="${1:-/home/natan/code/canalos/output/test/piper-pt-short.wav}"

curl -sS \
  -X POST \
  -H 'content-type: application/json' \
  -d "{\"audioPath\":\"${audio_path}\"}" \
  http://127.0.0.1:4311/caption/test
