# Workflow WSL Otimizado

## Raiz operacional

- Repositorios: `/home/natan/code/<repo>`
- Projeto atual: `/home/natan/code/canalos`
- Logs: `logs/`
- Documentacao: `docs/`
- Dados persistidos: `data/`
- Artefatos finais: `output/`

## Aliases globais adicionados

- `codehome` -> `cd /home/natan/code`
- `canalos` -> `cd /home/natan/code/canalos`
- `canalos-web` -> sobe o frontend do projeto
- `canalos-server` -> sobe o backend do projeto

## Convencoes de AGENTS e `.codex`

- Camada 1: `~/.codex/AGENTS.md`
- Camada 2: `AGENTS.md` do repositorio
- Camada 3: `.codex/config.toml` por projeto, apenas quando houver motivo real
- Camada 4: `AGENTS.override.md`, somente para override local consciente

Regra adotada: evitar duplicacao de regras entre global e projeto. O global define baseline; o projeto so cria `.codex/` quando ha necessidade especifica.

## Uso recomendado do Codex

### Console local

- `codex -C /home/natan/code/canalos`

### Execucao nao interativa com JSONL

- `codex exec --json --skip-git-repo-check --cd /home/natan/code/canalos "sua tarefa"`
- guardar mensagem final:
  - `codex exec --json --skip-git-repo-check --cd /home/natan/code/canalos --output-last-message logs/codex/final.txt "sua tarefa"`

### Jobs longos

- salve JSONL em `logs/codex/*.jsonl`
- salve a saida final em `logs/codex/*.last.txt`
- documente artefatos em `docs/` ou `data/reports/`

### Validacao

- `bash scripts/check-env.sh`
- `pnpm test`
- `pnpm --filter @canalos/server build`
- `pnpm --filter @canalos/web build`

### Retorno estruturado

- para jobs do backend, usar `POST /codex/run`
- para contratos simples de entrada/saida, usar `GET /bridge/task-contract` e `POST /bridge/result-summary`
