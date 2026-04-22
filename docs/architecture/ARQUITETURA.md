# Arquitetura

CanalOS foi montado como monorepo local e sem API paga. O fluxo central da rodada ficou assim:

1. `ideas` e `channels` entram no backend e no SQLite.
2. `packages/audio/py/tts_runner.py` gera narracao com Piper ou Kokoro-ONNX.
3. `packages/audio/py/caption_runner.py` usa faster-whisper para produzir segmentos com timestamp.
4. `packages/audio` importa trilhas/SFX, persiste catalogo e faz mix via FFmpeg local.
5. `packages/remotion` transforma narracao, captions e audio em MP4 vertical.
6. `apps/server` orquestra as rotas HTTP e os jobs do Codex.
7. `apps/web` expoe um painel minimo de operacao para usuario leigo.

## Decisoes centrais

- frontend e backend separados
- SQLite local via `node:sqlite`
- TTS e transcricao em Python isolado no proprio repo
- FFmpeg local ao projeto para nao depender do host
- Remotion com composicoes `historia-curta` e `whatif-curto`
- Codex nao interativo via `codex exec --json`

## Estrutura

- `apps/web`: painel React + Vite
- `apps/server`: API Fastify
- `packages/shared`: seeds, contratos e schema SQLite
- `packages/audio`: catalogo, importacao, sugestao e FFmpeg
- `packages/remotion`: composicoes verticais e contratos de render
- `data`: banco, modelos e relatorios
- `assets`: inbox e biblioteca de audio
- `output`: artefatos finais e testes
