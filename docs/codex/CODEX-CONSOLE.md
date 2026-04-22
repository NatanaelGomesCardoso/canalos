# Codex Console

## Rotas

- `GET /codex/ping`
  - confirma a presenca do binario `codex`
- `POST /codex/run`
  - dispara `codex exec --json`
  - grava:
    - `logs/codex/<job>.jsonl`
    - `logs/codex/<job>.stderr.log`
    - `logs/codex/<job>.last.txt`

## Wrapper atual

- `buildCodexExecArgs()` fixa:
  - `exec`
  - `--json`
  - `--skip-git-repo-check`
  - `--cd <cwd>`
  - `--output-last-message <arquivo>`

## Preparacao para App Server e SDK

Nesta rodada ficou preparada a operacao e a documentacao, com os comandos oficiais validados:

- `codex app-server --listen stdio://`
- `codex app-server --listen ws://127.0.0.1:4320`
- `codex app-server generate-ts`
- `codex app-server generate-json-schema`

O proximo passo recomendado e transformar isso em modulo dedicado do backend, com discovery de capacidades e tipagem gerada.
