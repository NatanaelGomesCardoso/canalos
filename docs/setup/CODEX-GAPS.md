# Codex Gaps

## Confirmado

- `codex` local existe e respondeu `codex-cli 0.122.0-alpha.13`.
- `codex exec --json` funciona via `POST /codex/run`.
- `codex app-server --listen ws://127.0.0.1:4320` foi operacionalizado como health check local.
- `codex app-server generate-ts` e `generate-json-schema` foram operacionalizados via backend.
- FFmpeg do host esta ausente; fallback local fica em `data/bin/ffmpeg`.
- SQLite CLI nao e requisito; persistencia usa `node:sqlite`.

## Gaps residuais

- App Server ainda nao executa thread/turn JSON-RPC dentro do CanalOS.
- WebSocket do App Server e experimental; manter loopback.
- Se o backend for exposto fora de `127.0.0.1`, precisa autenticacao antes.
- Jobs Codex ainda rodam de forma sincrona do ponto de vista HTTP.

## Impacto

O MVP ja tem integracao real minima com App Server/SDK, mas ainda nao deve ser vendido como console interativo completo.
