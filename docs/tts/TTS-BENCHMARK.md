# TTS Benchmark

- Ambiente: CPU local na WSL, sem API paga.
- Engines validados: Piper e Kokoro-ONNX.
- Cenarios: PT curto/medio/lote e EN curto/medio/lote.

| Engine | Language | Scenario | Voice | Duration ms | Throughput | Output | Notes |
| --- | --- | --- | --- | ---: | --- | --- | --- |
| piper | pt-BR | pt-short | pt_BR-faber-medium | 2155.13 | single | /home/natan/code/canalos/output/test/piper-pt-short.wav | pipeline robusto, voz menos natural mas previsivel |
| piper | pt-BR | pt-medium | pt_BR-faber-medium | 2280.77 | single | /home/natan/code/canalos/output/test/piper-pt-medium.wav | pipeline robusto, voz menos natural mas previsivel |
| piper | pt-BR | pt-batch | pt_BR-faber-medium | 6214.81 | triple-pass | /home/natan/code/canalos/output/test/piper-pt-batch.wav | pipeline robusto, voz menos natural mas previsivel |
| piper | en | en-short | en_US-lessac-medium | 1963.62 | single | /home/natan/code/canalos/output/test/piper-en-short.wav | pipeline robusto, voz menos natural mas previsivel |
| piper | en | en-medium | en_US-lessac-medium | 2317.26 | single | /home/natan/code/canalos/output/test/piper-en-medium.wav | pipeline robusto, voz menos natural mas previsivel |
| piper | en | en-batch | en_US-lessac-medium | 6337.71 | triple-pass | /home/natan/code/canalos/output/test/piper-en-batch.wav | pipeline robusto, voz menos natural mas previsivel |
| kokoro | pt-BR | pt-short | pf_dora | 1882.24 | single | /home/natan/code/canalos/output/test/kokoro-pt-short.wav | voz mais natural, mas pipeline depende de assets adicionais |
| kokoro | pt-BR | pt-medium | pf_dora | 3816.62 | single | /home/natan/code/canalos/output/test/kokoro-pt-medium.wav | voz mais natural, mas pipeline depende de assets adicionais |
| kokoro | pt-BR | pt-batch | pf_dora | 7494.06 | triple-pass | /home/natan/code/canalos/output/test/kokoro-pt-batch.wav | voz mais natural, mas pipeline depende de assets adicionais |
| kokoro | en | en-short | af_sarah | 1865.62 | single | /home/natan/code/canalos/output/test/kokoro-en-short.wav | voz mais natural, mas pipeline depende de assets adicionais |
| kokoro | en | en-medium | af_sarah | 3608.07 | single | /home/natan/code/canalos/output/test/kokoro-en-medium.wav | voz mais natural, mas pipeline depende de assets adicionais |
| kokoro | en | en-batch | af_sarah | 7371.35 | triple-pass | /home/natan/code/canalos/output/test/kokoro-en-batch.wav | voz mais natural, mas pipeline depende de assets adicionais |

## Leitura rapida

- Piper: setup mais direto e previsivel.
- Kokoro-ONNX: timbre mais natural, mas mais sensivel a assets e configuracao.
- `batch` foi medido como 3 geracoes sequenciais do mesmo caso, mantendo o ultimo arquivo como artefato.