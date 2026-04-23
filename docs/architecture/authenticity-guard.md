# Authenticity Guard

## Objetivo

Detectar risco de repeticao, industrializacao e baixa autoria antes de renderizar ou publicar.

## Contexto

O CanalOS precisava de uma checagem objetiva para nao repetir hooks, camera, motion e estrutura de cena entre producoes.

## Decisao

- Implementar heuristicas server-side com score, issues, sugestoes e `publishBlock`.
- Persistir relatorios em `authenticity_reports`.
- Atualizar snapshot de autenticidade no storyboard.

## Trade-offs

- O modulo nao finge precisao magica.
- As regras sao transparentes, mas menos sofisticadas que um sistema treinado em historico maior.

## Riscos

- Falso positivo em fluxos propositalmente minimalistas.
- Falso negativo quando a repeticao for mais semantica do que estrutural.

## Extensao futura

- Comparar contra historico maior de scripts e storyboards.
- Incluir metrica de assets usados no render final.

## Como validar

- Rodar `/api/storyboards/:id/authenticity-check`
- Verificar score, issues e sugestoes no frontend e no banco
