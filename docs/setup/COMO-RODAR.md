# Como Rodar

## Premissas

- Ambiente principal: WSL2.
- Raiz do repo: `/home/natan/code/canalos`.
- Sem API paga como dependencia do MVP.
- Backend escuta somente em `127.0.0.1`.

## Portas canonicas

- Backend Fastify: `http://127.0.0.1:4311`
- Frontend Vite: `http://127.0.0.1:4178`
- Checagem temporaria do Codex App Server: `ws://127.0.0.1:4320`

As portas ficam centralizadas em `scripts/config.sh`.

## 1. Entrar no projeto

```bash
cd /home/natan/code/canalos
```

## 2. Instalar dependencias JS

```bash
pnpm install
```

## 3. Bootstrap local

```bash
pnpm bootstrap
```

Esse comando roda:

- `bash scripts/provision-ffmpeg.sh`
- `bash scripts/bootstrap-python.sh`

FFmpeg:

- primeiro respeita `CANALOS_FFMPEG_PATH`, se existir;
- depois tenta `data/bin/ffmpeg`;
- depois tenta `ffmpeg-static`;
- por fim tenta copiar `ffmpeg` do host;
- se nada existir, falha com impacto claro.

Python:

- usa `.venv/bin/python` se ja existir;
- tenta `python3 -m venv .venv`;
- se `ensurepip/venv` falhar, tenta `python3 -m virtualenv .venv`;
- se `virtualenv` nao existir mas `pip` existir, instala `virtualenv` no usuario;
- se nada disso funcionar, informa que `python3-venv` ou `python3-pip` precisam ser instalados no WSL2.

## 4. Auditar o ambiente

```bash
bash scripts/check-env.sh
```

## 5. Subir backend e frontend

```bash
bash scripts/dev-up.sh
```

O script:

- provisiona o FFmpeg local;
- grava logs em `logs/dev/server.log` e `logs/dev/web.log`;
- grava PIDs em `logs/dev/*.pid`;
- usa `setsid` para os processos sobreviverem ao encerramento do shell executor;
- valida readiness antes de declarar sucesso.

## 6. Operar pelos wrappers

```bash
bash scripts/codex-ping.sh
bash scripts/tts-benchmark.sh
bash scripts/caption-test.sh /home/natan/code/canalos/output/test/piper-pt-short.wav
bash scripts/audio-import.sh
bash scripts/audio-mix-test.sh /home/natan/code/canalos/output/test/piper-pt-short.wav
bash scripts/render-test.sh
```

## 7. Encerrar

```bash
bash scripts/dev-down.sh
```

## Saidas principais

- Banco: `data/db/canalos.sqlite`
- Benchmark TTS: `docs/tts/TTS-BENCHMARK.md` e `data/reports/tts-benchmark.json`
- Captions: `docs/captions/CAPTION-ENGINE.md` e `output/test/caption-test.json`
- Audio: `assets/audio/library/`, `docs/audio/`
- Codex logs: `logs/codex/`
- Codex App Server SDK/schema gerados sob demanda: `logs/codex-app-server/generated/`
- MP4s de teste: `output/test/`
