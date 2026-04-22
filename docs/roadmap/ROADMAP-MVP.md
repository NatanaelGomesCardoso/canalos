# Roadmap MVP

## Ja entregue nesta rodada

- saneamento do baseline Codex
- monorepo CanalOS
- painel web minimo
- backend Fastify minimo
- SQLite com schema inicial
- TTS local com Piper e Kokoro-ONNX
- captions com faster-whisper
- importacao e mix de audio
- render Remotion em MP4 vertical
- wrappers shell e documentacao base

## Proximos passos recomendados

- persistir `tts_runs`, `caption_runs`, `render_jobs` e `codex_jobs` com mais detalhe no banco
- criar catalogo visual local para cada canal
- melhorar heuristica de sugestao de trilha/SFX
- adicionar job queue real para render e TTS
- operacionalizar integracao `codex app-server` e SDK
- criar painel de QC com score por video
- refinar composições com assets visuais e dinamica de cenas

## Fora de escopo desta rodada

- autopost
- APIs pagas
- GPT backend
- geracao musical como nucleo do pipeline
