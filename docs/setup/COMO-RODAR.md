# Como Rodar

## 1. Entrar no projeto

- `cd /home/natan/code/canalos`

## 2. Instalar dependencias JS

- `pnpm install`

## 3. Preparar Python local

Se `.venv/` nao existir:

- `python3 -m pip install --user --break-system-packages virtualenv`
- `python3 -m virtualenv .venv`
- `.venv/bin/pip install -r packages/audio/py/requirements.txt`

## 4. Auditar o ambiente

- `bash scripts/check-env.sh`

## 5. Subir backend e frontend

- `bash scripts/dev-up.sh`

URLs esperadas:

- backend: `http://127.0.0.1:4311`
- frontend: `http://127.0.0.1:4178`

## 6. Rodar os wrappers operacionais

- `bash scripts/codex-ping.sh`
- `bash scripts/tts-benchmark.sh`
- `bash scripts/caption-test.sh /home/natan/code/canalos/output/test/piper-pt-short.wav`
- `bash scripts/audio-import.sh`
- `bash scripts/audio-mix-test.sh /home/natan/code/canalos/output/test/piper-pt-short.wav`
- `bash scripts/render-test.sh`

## 7. Encerrar

- `bash scripts/dev-down.sh`

## Saidas principais desta rodada

- banco: `data/db/canalos.sqlite`
- benchmark TTS: `docs/tts/TTS-BENCHMARK.md`
- captions: `docs/captions/CAPTION-ENGINE.md`
- audio: `docs/audio/`
- MP4s de teste: `output/test/`
