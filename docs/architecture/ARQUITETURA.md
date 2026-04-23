# Arquitetura

CanalOS e um monorepo local para operar quatro canais de videos curtos sem depender de API paga.

## Fluxo central

1. `channels` e `ideas` entram pelo backend e sao semeados no SQLite.
2. `packages/audio/py/tts_runner.py` gera narracao com Piper ou Kokoro-ONNX.
3. `packages/audio/py/caption_runner.py` usa faster-whisper local para gerar segmentos com timestamp.
4. `packages/audio` importa trilhas/SFX, normaliza licenca/tags/origem e faz mix via FFmpeg local.
5. `packages/remotion` transforma narracao, captions e audio em MP4 vertical.
6. `apps/server` orquestra rotas HTTP, persistencia de jobs e integrações Codex.
7. `apps/web` expoe as telas operacionais para usuario leigo.

## Decisoes centrais

- Frontend e backend separados.
- Backend local em `127.0.0.1:4311`.
- Frontend local em `127.0.0.1:4178`.
- SQLite local via `node:sqlite`.
- Jobs persistidos em `tts_runs`, `caption_runs`, `render_jobs` e `codex_jobs`.
- FFmpeg resolvido por `CANALOS_FFMPEG_PATH`, `ffmpeg-static`, `data/bin/ffmpeg` ou host.
- TTS e captions rodam em `.venv/` local.
- Remotion usa composições `historia-curta` e `whatif-curto`.
- Codex mantém duas trilhas: `codex exec --json` e checagem/geração mínima do `codex app-server`.
- Packages expõem entrypoints `@canalos/shared`, `@canalos/audio` e `@canalos/remotion`.

## Estrutura

- `apps/web`: painel React + Vite com TTS Lab, Audio Backbone, Codex Console e Render Queue.
- `apps/server`: API Fastify e orquestração dos jobs.
- `packages/shared`: seeds, contratos, schema SQLite e repositório de jobs.
- `packages/audio`: catalogo, importacao, sugestao, tagging e FFmpeg.
- `packages/remotion`: composições verticais e contratos de render.
- `data`: banco, modelos e relatorios.
- `assets`: inbox e biblioteca de audio.
- `output`: artefatos finais e testes.
- `logs`: jobs, Codex, App Server e dev server.

## Persistencia de jobs

Cada job persistido registra, quando aplicavel:

- `id`
- `type`
- `status`
- `payload_path`
- `output_path`
- `log_path`
- `error_summary`
- `started_at`
- `completed_at`
- `summary`

O banco e fonte de consulta para as telas operacionais; os arquivos continuam sendo os artefatos auditaveis.
