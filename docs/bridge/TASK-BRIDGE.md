# Task Bridge

## Contrato de entrada

Rota: `GET /bridge/task-contract`

Campos principais:

- `objective`
- `constraints`
- `inputs`
- `expected_output`

## Resumo de retorno

Rota: `POST /bridge/result-summary`

Estrutura minima:

```json
{
  "summary": "o que foi feito",
  "artifacts": [
    "output/test/render_*.mp4"
  ],
  "failures": []
}
```

## Objetivo

O bridge existe para o usuario leigo conseguir pedir algo operacional em formato simples e receber:

- resumo
- artefatos
- falhas
- proximos passos
