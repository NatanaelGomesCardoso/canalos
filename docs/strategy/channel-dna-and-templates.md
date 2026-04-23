# Channel DNA and Templates

## Objetivo

Explicar como templates e channel DNA se relacionam sem engessar o output.

## Contexto

O CanalOS precisava preservar identidade de canal sem transformar tudo em copia da copia.

## Decisao

- `channel_dna_snapshot` entra como contexto opcional no storyboard e na autenticidade.
- Templates iniciais cobrem history, what-if, terror, POV e catalogo.
- O DNA informa preferencias, nao trava o gerador.

## Trade-offs

- Menos automatismo, mais criterio humano.

## Riscos

- DNA excessivamente rigido pode elevar repeticao.

## Extensao futura

- Perfis por canal com overrides de template e playbooks.

## Como validar

- Gerar storyboards com e sem DNA
- Comparar risco de repeticao e variedade
