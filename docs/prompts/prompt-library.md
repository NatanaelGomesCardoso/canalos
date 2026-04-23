# Prompt Library

## Objetivo

Organizar prompts operacionais prontos para narracao, musica, SFX, roteiro, storyboard, autenticidade e assets.

## Contexto

Os prompts estavam dispersos e sem contrato estavel de variaveis.

## Decisao

- Persistir `prompt_library_entries` localmente.
- Semear chaves operacionais iniciais para TTS, musica, SFX, roteiro, storyboard, autenticidade, nicho e sprite sheet.
- Renderizar exemplos preenchidos a partir de variaveis explicitas.

## Trade-offs

- Biblioteca menor, mas util de verdade.
- Sem integracao com provedores externos nesta rodada.

## Riscos

- Prompts podem envelhecer quando o workflow mudar.

## Extensao futura

- Versionamento por canal e provedor.
- Favoritos e prompts customizados por usuario.

## Como validar

- Abrir a Prompt Library no app
- Filtrar por categoria
- Copiar e preencher exemplos
