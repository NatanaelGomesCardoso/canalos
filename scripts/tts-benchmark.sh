#!/usr/bin/env bash
set -euo pipefail

curl -sS -X POST http://127.0.0.1:4311/tts/benchmark
