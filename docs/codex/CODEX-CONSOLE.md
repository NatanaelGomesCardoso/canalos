# Codex Console

## Rotas

- `GET /codex/ping`
  - confirma a presenca do binario `codex`.
- `POST /codex/run`
  - dispara `codex exec --json`.
  - grava:
    - `logs/codex/<job>.request.json`
    - `logs/codex/<job>.jsonl`
    - `logs/codex/<job>.stderr.log`
    - `logs/codex/<job>.last.txt`
  - persiste em `codex_jobs`.
- `GET /codex/jobs`
  - lista historico persistido.
- `POST /codex/app-server/check`
  - sobe temporariamente `codex app-server --listen ws://127.0.0.1:4320`.
  - valida `/readyz` e `/healthz`.
  - encerra o processo ao final.
  - persiste o check em `codex_jobs`.
- `POST /codex/app-server/generate-sdk`
  - roda `codex app-server generate-ts`.
  - roda `codex app-server generate-json-schema`.
  - grava saidas em `logs/codex-app-server/generated/<job>/`.
  - persiste a geracao em `codex_jobs`.

## Wrapper `codex exec --json`

`buildCodexExecArgs()` fixa:

- `exec`
- `--json`
- `--skip-git-repo-check`
- `--cd <cwd>`
- `--output-last-message <arquivo>`

## App Server

A integração implementada e minima e real:

- nao executa thread/turn de chat;
- nao depende de API paga para o check;
- usa loopback;
- valida health real do processo local;
- gera bindings/schema oficiais pelo proprio CLI instalado.

Referencia oficial consultada: `https://developers.openai.com/codex/app-server`.

Notas de limite:

- O transporte WebSocket do App Server ainda e experimental.
- Listener remoto nao deve ser exposto sem auth.
- O CanalOS usa `ws://127.0.0.1:4320` apenas durante a checagem local.
