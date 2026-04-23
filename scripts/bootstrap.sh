#!/usr/bin/env bash
set -euo pipefail

source "$(dirname "$0")/config.sh"
cd "$CANALOS_REPO_ROOT"

bash scripts/provision-ffmpeg.sh
bash scripts/bootstrap-python.sh

echo "bootstrap_ok"
