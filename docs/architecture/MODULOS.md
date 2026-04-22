# Modulos

## Apps

- `apps/web`
  - rotas minimas do painel
  - leitura de `/health` e `/channels`
- `apps/server`
  - rotas HTTP do MVP
  - orquestracao de TTS, caption, audio, render e Codex

## Packages

- `packages/shared`
  - 4 canais seed
  - ideias seed
  - schema SQLite com tabelas do MVP
- `packages/audio`
  - importacao local de trilhas/SFX
  - classificacao `music`/`sfx`
  - sugestao por tags
  - mix de voz + trilha + SFX via FFmpeg
- `packages/audio/py`
  - runners de Piper
  - runners de Kokoro-ONNX
  - runner de faster-whisper
- `packages/remotion`
  - contrato de props para render
  - composicoes `historia-curta` e `whatif-curto`

## Dados

- `data/db/canalos.sqlite`: banco local
- `data/models/`: modelos de TTS e whisper
- `data/reports/`: relatorios auxiliares

## Artefatos

- `assets/audio/inbox/`: entrada local
- `assets/audio/library/`: biblioteca persistida
- `logs/codex/`: JSONL e `last.txt`
- `logs/jobs/`: payloads intermediarios
- `output/test/`: WAVs, JSON e MP4s de validacao
