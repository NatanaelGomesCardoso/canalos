#!/usr/bin/env bash
set -euo pipefail

source "$(dirname "$0")/config.sh"
cd "$CANALOS_REPO_ROOT"

if ! command -v python3 >/dev/null 2>&1; then
  echo "python3_missing: instale python3 no WSL2 antes de rodar TTS/captions" >&2
  exit 1
fi

create_venv() {
  if python3 -m venv .venv >/tmp/canalos-venv.log 2>&1; then
    return 0
  fi

  if python3 -m virtualenv .venv >/tmp/canalos-virtualenv.log 2>&1; then
    return 0
  fi

  if python3 -m pip --version >/dev/null 2>&1; then
    python3 -m pip install --user --break-system-packages virtualenv
    python3 -m virtualenv .venv
    return 0
  fi

  echo "python_venv_failed: python3 -m venv e virtualenv falharam; instale python3-venv ou python3-pip no WSL2" >&2
  echo "impacto: rotas /tts/* e /caption/* nao funcionarao sem .venv/bin/python" >&2
  exit 1
}

if [ ! -x .venv/bin/python ]; then
  create_venv
fi

.venv/bin/python -m pip install -r packages/audio/py/requirements.txt
.venv/bin/python --version
echo "python_bootstrap_ok"
