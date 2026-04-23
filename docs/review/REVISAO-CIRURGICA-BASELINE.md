# Revisao Cirurgica Baseline

## Confirmado antes das mudancas

- Repo em `/home/natan/code/canalos`.
- Branch `main`.
- Backend real em `127.0.0.1:4311`.
- Frontend real em `127.0.0.1:4178`.
- README antigo ainda citava `5173` e `3333`.
- Tabelas `tts_runs`, `caption_runs`, `render_jobs` e `codex_jobs` existiam, mas sem writes reais.
- TTS, caption, audio mix, render vertical e `codex exec --json` ja tinham artefatos gerados.
- FFmpeg do host ausente; fallback local em `data/bin/ffmpeg`.
- Python local em `.venv/bin/python`.

## Inventario do que nao deve quebrar

- Geração TTS com Piper e Kokoro-ONNX.
- Caption com faster-whisper.
- Importação e sugestão de audio.
- Mix de voz + trilha + SFX via FFmpeg.
- Render Remotion vertical.
- `codex exec --json` com JSONL, stderr e last message.
- Separação backend/frontend.
- Operação local sem API paga obrigatória.

## Checklist minima de regressao

- `pnpm test`
- `pnpm build`
- `bash scripts/check-env.sh`
- `bash scripts/dev-up.sh`
- `curl http://127.0.0.1:4311/health`
- `curl http://127.0.0.1:4311/channels`
- `curl http://127.0.0.1:4311/ideas`
- `bash scripts/tts-benchmark.sh`
- `bash scripts/caption-test.sh /home/natan/code/canalos/output/test/piper-pt-short.wav`
- `bash scripts/audio-import.sh`
- `curl -X POST http://127.0.0.1:4311/audio/suggest`
- `bash scripts/audio-mix-test.sh /home/natan/code/canalos/output/test/piper-pt-short.wav`
- `bash scripts/render-test.sh`
- `bash scripts/codex-ping.sh`
- `POST /codex/run`
- `POST /codex/app-server/check`
- `POST /codex/app-server/generate-sdk`
- validar contagens no SQLite.
