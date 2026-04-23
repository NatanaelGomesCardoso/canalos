# Audio Backbone

## Objetivo

Manter uma biblioteca local de trilhas e SFX com origem, licenca, tags e seguranca por plataforma.

## Fluxo atual

- Inbox local: `assets/audio/inbox/`
- Biblioteca persistida: `assets/audio/library/`
- Tabela principal: `audio_assets`
- Rotas:
  - `POST /audio/import`
  - `GET /audio/library`
  - `POST /audio/suggest`
  - `POST /audio/mix-test`

## Governanca aplicada

- `license` e normalizada para valores previsiveis:
  - `cc0`
  - `public-domain`
  - `royalty-free-local`
  - `owned`
  - `restricted-review`
- licenca desconhecida vira `restricted-review`.
- `sourceName` e normalizado como slug.
- tags recebem:
  - termos informados;
  - titulo;
  - tipo (`music` ou `sfx`);
  - licenca normalizada;
  - origem normalizada.
- `platformSafety` mantem booleanos por plataforma.
- `platformRisk` explicita `safe` ou `review`.

## Fixtures atuais

- `fixture-ambient-track.wav`
- `fixture-impact-sfx.wav`

Esses fixtures sao gerados localmente pelo pipeline com FFmpeg e marcados como `royalty-free-local`.

## Mix

`POST /audio/mix-test` combina:

- voz em `output/test/piper-pt-short.wav` por padrao;
- trilha de fundo;
- SFX de impacto;
- saida WAV em `output/test/mix-test-*.wav`.
