# Storyboard Studio

## Objetivo

Permitir abrir, gerar, editar e exportar storyboards com cenas operacionais claras.

## Contexto

O sistema ja tinha `scripts`, `audio`, `render` e jobs persistidos, mas nao tinha uma entidade editorial intermediaria entre roteiro e video final.

## Decisao

- Criar tabelas `storyboards`, `storyboard_scenes` e `scene_templates`.
- Persistir cenas editaveis com duracao, narracao, visual, camera, motion, SFX, musica e notas.
- Expor rotas CRUD, auto-storyboard, export de render JSON e authenticity check.

## Trade-offs

- Primeira versao sem editor visual complexo.
- Reordenacao e edicao sao baseadas em formularios e cards, nao em canvas.

## Riscos

- Se o usuario alterar duracoes demais, o storyboard pode precisar ajuste manual para bater a meta final.
- O gerador atual usa heuristicas deterministicas, nao um planejador multimodal.

## Extensao futura

- Timeline drag-and-drop leve.
- Presets por canal.
- Vinculo direto com jobs de render e TTS.

## Como validar

- Criar storyboard por `/api/storyboards`
- Editar cenas por `/api/storyboards/:id/scenes/:sceneId`
- Exportar por `/api/storyboards/:id/export-render-json`
