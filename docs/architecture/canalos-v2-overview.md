# CanalOS V2 Overview

## Objetivo

Expandir o CanalOS de um pipeline linear de roteiro + TTS + render para um sistema editorial com storyboard, biblioteca de prompts, guard rails de autenticidade e documentacao viva.

## Contexto

O stack atual usa Fastify, React/Vite, SQLite local e pacotes compartilhados. A rodada precisava crescer sem reescrever a base nem acoplar frontend direto a geracao.

## Decisao

- Manter `packages/shared` como centro de schemas, seeds e repositorios SQLite.
- Manter `apps/server` como unica borda HTTP para geracao, persistencia e analise.
- Manter `apps/web` como shell operacional simples com novas telas para Storyboard Studio, Prompt Library e Knowledge System.

## Trade-offs

- Menos abstracao e menos arquivos auxiliares agora.
- `App.tsx` e `apps/server/src/index.ts` continuam concentrando parte do fluxo.
- Em troca, o encaixe ficou consistente com o MVP atual e de baixo risco.

## Riscos

- Crescimento adicional pode pedir modularizacao de rotas e do shell web.
- Heuristicas de autenticidade ainda sao deterministicas e conservadoras, nao “inteligentes”.

## Extensao futura

- Filas assicronas para geracao pesada.
- Persistencia por workspace/projeto.
- Integracoes mais profundas com audio e render por job.

## Como validar

- `pnpm test`
- `pnpm build`
- `pnpm dev` e abrir `http://127.0.0.1:4178`
