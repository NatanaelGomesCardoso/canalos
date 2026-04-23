# Storyboard to Render

## Objetivo

Definir o fluxo operacional do roteiro ate o JSON de render.

## Contexto

Antes desta rodada havia ligacao direta demais entre roteiro textual e render de teste.

## Decisao

1. Abrir ou criar storyboard.
2. Gerar cenas a partir do roteiro.
3. Ajustar duracao, narracao, visual, camera, motion e tags de audio.
4. Rodar Authenticity Guard.
5. Exportar JSON de render versionado.

## Trade-offs

- Mais uma etapa editorial, porem com maior controle.
- Mais persistencia local, porem com auditoria melhor.

## Riscos

- Storyboards pobres geram render pobre; o export nao corrige conteudo ruim.

## Extensao futura

- Acionar render diretamente a partir do storyboard aprovado.

## Como validar

- Gerar storyboard
- Conferir duracao total
- Exportar JSON
- Consumir o contrato no Render Queue
