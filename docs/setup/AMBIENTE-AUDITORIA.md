# Ambiente Auditoria

Data da auditoria: 2026-04-22

## Host e WSL

- Host: Windows com WSL2 confirmado pelo kernel `6.6.87.2-microsoft-standard-WSL2`.
- Distro ativa: `Ubuntu 24.04.4 LTS (noble)`.
- WSL default: `Ubuntu-24.04`, versao `2`.
- Usuario atual: `natan`.
- Shell atual: `/bin/bash`.
- Diretoria de trabalho padrao adotada: `/home/natan/code`.

## Toolchain detectado

- `node`: `v24.15.0`
- `npm`: `11.12.1`
- `pnpm`: `10.33.1`
- `yarn`: `1.22.22`
- `python3`: `3.12.3`
- `pip3`: `26.0.1`
- `git`: `2.43.0`
- `codex`: `codex-cli 0.122.0-alpha.13`
- `ffmpeg` no host: ausente
- `ffmpeg` no projeto: `data/bin/ffmpeg` com `ffmpeg version 7.0.2-static`
- `remotion` no projeto: `@remotion/cli 4.0.451`
- `sqlite3` CLI: ausente
- `node:sqlite`: funcional
- `gcc`: `13.3.0`
- `make`: `4.3`

## Recursos da maquina

- Disco livre em `/home`: ~`945G`
- Disco livre em `/mnt/c`: ~`134G`
- RAM total: `7.8GiB`
- RAM disponivel na foto da auditoria: `6.1GiB`
- Swap: `8.0GiB`
- CPU detectada: `AMD Ryzen 5 4600G with Radeon Graphics`
- vCPUs visiveis dentro da WSL: `4`
- GPU detectavel: nao confirmada; `nvidia-smi` e `lspci` nao estavam disponiveis

## Observacoes operacionais

- `sudo` existe, mas pede senha.
- `python3 -m venv` falha por ausencia de `ensurepip`; foi necessario usar `virtualenv`.
- O projeto depende de binarios locais empacotados dentro do proprio workspace para TTS, render e mixagem.
