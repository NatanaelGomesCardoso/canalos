# Codex Gaps

## Gaps confirmados do ambiente

- `python3 -m venv` nao funciona porque falta `ensurepip`.
- `ffmpeg` nao existe no host; o projeto usa fallback local em `data/bin/ffmpeg`.
- `sqlite3` CLI nao existe no host; a persistencia atual usa `node:sqlite`.
- `pnpm install` bloqueou `postinstall` de `ffmpeg-static`; o binario precisou ser materializado explicitamente no projeto.
- `codex exec` em subprocesso precisa de `stdin` fechado; o primeiro wrapper do backend travou ate essa correcao.
- avisos de keyring/OAuth do Codex aparecem na WSL porque nao ha `org.freedesktop.secrets` disponivel.
- alguns plugins temporarios do Codex geram warnings de manifesto sobre `defaultPrompt`; isso nao bloqueou o bootstrap, mas adiciona ruido de log.

## Gaps conhecidos, mas nao bloqueantes

- GPU nao foi confirmada por ferramenta nativa da WSL nesta VM.
- `scripts/dev-up.sh` e `scripts/dev-down.sh` funcionam no uso local normal, mas o executor desta sessao mata processos `nohup` ao encerrar o comando; por isso a validacao aqui foi feita com sessoes TTY persistentes.
- Integracao real com `codex app-server` e SDK ficou preparada em documentacao e convencoes, nao operacionalizada em codigo nesta rodada.
