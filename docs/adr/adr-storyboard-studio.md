# ADR Storyboard Studio

## Objetivo

Registrar a decisao tecnica da rodada critica.

## Contexto

O repo ja tinha Fastify, React/Vite, SQLite e pacotes compartilhados. A rodada precisava introduzir Storyboard Studio, Prompt Library, Authenticity Guard e docs web/offline sem trocar stack.

## Decisao

- Reusar `packages/shared` para schemas, seeds e repositórios.
- Adicionar tabelas de dominio no SQLite existente.
- Expor tudo por backend Fastify.
- Reusar o shell React existente para as novas telas.

## Trade-offs

- Menos isolamento modular imediato.
- Menor custo de integracao e regressao.

## Riscos

- Arquivos centrais podem crescer demais se novas rodadas seguirem no mesmo padrao.

## Extensao futura

- Separar rotas em plugins Fastify.
- Separar paginas em pasta `src/pages`.

## Como validar

- Verificar contratos zod, repositorios, rotas e telas sob teste.
