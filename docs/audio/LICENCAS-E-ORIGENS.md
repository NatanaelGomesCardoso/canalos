# Licencas e Origens

## Regras atuais

- Todo asset importado precisa de `sourceName`.
- Todo asset importado precisa de `license`.
- Licenca desconhecida vira `restricted-review`.
- `restricted-review` nao deve ser usado em publicacao sem verificacao humana.
- Fixtures locais desta rodada foram gerados pelo proprio pipeline com FFmpeg e marcados como `royalty-free-local`.

## Licencas aceitas

- `cc0`
- `public-domain`
- `royalty-free-local`
- `owned`
- `restricted-review`

## Plataformas

O catalogo guarda:

- `platformSafety`: booleanos para YouTube, TikTok e Instagram.
- `platformRisk`: `safe` ou `review` para cada plataforma.

Quando houver duvida, tratar como `review`.
