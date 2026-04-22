# Codex Saneamento

## Backup criado antes das mudancas

- Snapshot: `/home/natan/backup-codex-sanitize-20260422-190055`
- Conteudo preservado:
  - copia integral de `~/.codex/`
  - `AGENTS.md` e `.codex/` relevantes de repositorios antigos

## Itens classificados

### Util e manter

- Plugins globais curados:
  - `superpowers@openai-curated`
  - `build-web-apps@openai-curated`
- `memories = true`
- `shell_snapshot = true`
- registro MCP `openaiDeveloperDocs`
- `AGENTS.md` especificos de outros projetos em `/home/natan/code/*`
- `.codex/config.toml` especifico de `grafik-harness`
- `auth.json` global existente, mantido sem leitura de segredos

### Util, mas adaptado

- `~/.codex/config.toml`
  - mantido em chaves oficiais atuais
  - `web_search` definido explicitamente como `live`
  - `agents.max_threads = 2`
  - `agents.max_depth = 1`
  - trust reduzido para `/home/natan/code`
- `~/.codex/AGENTS.md`
  - deixou de estar vazio
  - virou baseline global curto e previsivel
- `~/.bash_aliases`
  - criado para consolidar aliases WSL basicos do workspace

### Obsoleto ou ruidoso

- `~/.codex/rules/default.rules`
  - continha permissões historicas de `npm`, `curl localhost`, `rm`, `playwright`, syncs antigos e outros comandos de projetos passados
  - foi zerado para remover heranca de ruido
- perfis globais antigos `harness`/`audit`
  - removidos do baseline por duplicarem acesso irrestrito sem necessidade geral

### Perigoso ou conflitante

- trust global em `/home/natan`
  - removido para evitar abrangencia excessiva
- perfis com `approval_policy = "never"` no baseline global
  - removidos para evitar comportamento surpreendente fora de contexto
- regras herdadas de delete/curl/playwright
  - removidas do arquivo global de execpolicy

## Arquivos globais criados ou alterados

- `~/.codex/config.toml`
- `~/.codex/AGENTS.md`
- `~/.codex/rules/default.rules`
- `~/.bash_aliases`

## Baseline resultante

- WSL2 como ambiente principal
- `danger-full-access` assumido como escolha consciente para VM confiavel
- `approval_policy = "on-request"`
- `web_search = "live"`
- subagentes limitados por configuracao
- hooks globais continuam desativados
- nenhuma estrutura customizada em `~/.codex/agents/` foi criada por nao haver ganho real nesta rodada
