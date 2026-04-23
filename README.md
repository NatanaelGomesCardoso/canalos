# CanalOS

Software local para operar canais de vídeos curtos com IA sem depender de APIs pagas.

## Como rodar

```bash
cd /home/natan/code/canalos
pnpm install
pnpm bootstrap
pnpm dev
```

Rotas principais:

- Frontend: `http://127.0.0.1:4178`
- Backend: `http://127.0.0.1:4311/health`

Portas canonicas:

- backend: `4311`
- frontend: `4178`
- Codex App Server check local: `4320` durante a checagem

Documentação operacional:

- `docs/setup/COMO-RODAR.md`
- `docs/architecture/ARQUITETURA.md`
- `docs/review/REVISAO-CIRURGICA-RESULTADO.md`
- `docs/roadmap/ROADMAP-MVP.md`
