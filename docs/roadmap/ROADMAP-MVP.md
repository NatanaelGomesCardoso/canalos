# Roadmap MVP

## Entregue e preservado

- Monorepo CanalOS.
- Backend Fastify local.
- Frontend React/Vite local.
- SQLite com schema inicial.
- TTS local com Piper e Kokoro-ONNX.
- Captions com faster-whisper.
- Importacao, sugestao e mix de audio.
- Render Remotion em MP4 vertical.
- `codex exec --json` com logs JSONL.
- Wrappers shell e documentação base.

## Entregue nesta revisao cirurgica

- Portas canonicas: backend `4311`, frontend `4178`.
- Bootstrap reproduzivel para FFmpeg e Python.
- `dev-up/dev-down` com logs, PIDs e readiness.
- Persistencia real em:
  - `tts_runs`
  - `caption_runs`
  - `render_jobs`
  - `codex_jobs`
- Repositorio de jobs em `packages/shared/src/jobs.ts`.
- Codex App Server minimo real:
  - health check local em loopback;
  - geracao de TypeScript bindings;
  - geracao de JSON Schema.
- Quatro telas operacionais:
  - TTS Lab
  - Audio Backbone
  - Codex Console
  - Render Queue
- Entry points de packages para reduzir imports diretos.
- Governanca de audio com licenca/origem/tags/risco por plataforma.

## Proximos passos recomendados

- Criar fila assíncrona real para jobs longos.
- Adicionar cancelamento de render/TTS.
- Adicionar pagina de detalhe por job.
- Adicionar upload local controlado para Audio Backbone.
- Adicionar QC com checklist por video.
- Evoluir o App Server de health/generate para cliente JSON-RPC real quando a API estabilizar.

## Fora de escopo

- Autopost.
- API paga.
- GPT backend proprio.
- Geracao musical como nucleo do pipeline.
- Reescrita de stack.
