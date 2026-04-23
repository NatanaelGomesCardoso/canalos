# Revisao Cirurgica Resultado

## Mantido

- Stack atual: pnpm, Fastify, React/Vite, SQLite, Python local, Remotion e Codex CLI.
- TTS Piper/Kokoro.
- Caption faster-whisper.
- Mix FFmpeg.
- Render vertical.
- `codex exec --json`.
- Operação local em WSL2.

## Alterado

- README e setup agora usam portas reais `4311` e `4178`.
- `scripts/config.sh` centraliza portas.
- `scripts/provision-ffmpeg.sh` materializa fallback local de FFmpeg.
- `scripts/bootstrap-python.sh` cria `.venv` com fallback para `virtualenv`.
- `scripts/dev-up.sh` usa `setsid`, logs, PIDs e readiness.
- `scripts/dev-down.sh` encerra processos filhos e PIDs registrados.
- Schema SQLite foi expandido sem apagar tabelas existentes.
- `packages/shared/src/jobs.ts` concentra persistencia/listagem de jobs.
- Fluxos TTS, caption, render e Codex agora persistem lifecycle no banco.
- Codex App Server ganhou check real e geração real de SDK/schema.
- Frontend ganhou quatro telas operacionais.
- Audio ganhou normalização de licença, origem, tags e risco.
- Package entrypoints reduzem imports diretos de `src` nos apps.

## Removido

- Referências antigas a backend `3333` e frontend `5173`.
- Dependência implícita de `nohup` sobreviver ao executor.
- Estado de jobs apenas em memória/arquivo sem referência persistida.

## Validações rodadas

- `pnpm test`: 7 arquivos, 11 testes, passou.
- `pnpm build`: passou.
- `bash scripts/check-env.sh`: passou.
- `bash scripts/dev-up.sh`: server e web prontos.
- `GET /health`, `/channels`, `/ideas`: passaram.
- `bash scripts/tts-benchmark.sh`: passou, 12 casos.
- `bash scripts/caption-test.sh`: passou, 1 segmento.
- `bash scripts/audio-import.sh`: passou, 2 assets.
- `POST /audio/suggest`: passou.
- `bash scripts/audio-mix-test.sh`: passou.
- `bash scripts/render-test.sh`: passou depois de correção no pacote Remotion.
- `bash scripts/codex-ping.sh`: passou.
- `POST /codex/run`: passou.
- `POST /codex/app-server/check`: passou.
- `POST /codex/app-server/generate-sdk`: passou.
- Rotas frontend `/tts-lab`, `/audio-backbone`, `/codex-console`, `/render-queue`: HTTP 200.

## Falhas observadas e tratadas

- `dev-up` inicialmente declarava readiness, mas os processos morriam ao fim do comando executor.
  - Causa: subprocessos herdavam a sessão do comando.
  - Correção: `setsid` em `scripts/dev-up.sh`.
- Primeiro render apos ajuste de TypeScript falhou porque o bundler Remotion resolveu `Root.js` literalmente dentro de `src`.
  - Causa: imports `.js` eram adequados para `NodeNext`, mas inadequados para o bundler Remotion.
  - Correção: `packages/remotion/tsconfig.json` usa `moduleResolution: Bundler` e imports sem extensão no pacote Remotion.

## Evidencia de persistencia

- `tts_runs=13`
- `caption_runs=1`
- `render_jobs=2`
- `codex_jobs=3`
- `audio_assets=2`

## Artefatos gerados

- `data/reports/tts-benchmark.json`
- `docs/tts/TTS-BENCHMARK.md`
- `output/test/caption-test.json`
- `output/test/mix-test-20260423002605142.wav`
- `docs/audio/RUNTIME-SUMMARY.md`
- `output/test/render_20260423002011478.mp4`
- `logs/codex/codex_20260423002106293.jsonl`
- `logs/codex/codex_20260423002106293.last.txt`
- `logs/codex-app-server/generated/codex_app_server_sdk_20260423002057177/`

## Pendencias honestas

- App Server ainda nao executa thread/turn JSON-RPC; nesta rodada ficou health real e geração SDK/schema.
- Jobs longos ainda sao síncronos do ponto de vista HTTP.
- Frontend nao tem upload de audio por navegador; ingestao local e via inbox.
- Nao ha cancelamento de jobs.
- Nao ha autenticação porque o backend está preso a `127.0.0.1`; se expuser fora do host, precisa auth antes.
