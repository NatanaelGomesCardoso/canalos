from __future__ import annotations

import json
import sys
import urllib.request
import wave
from pathlib import Path
from time import perf_counter

import soundfile as sf
from kokoro_onnx import Kokoro
from piper import PiperVoice
from piper.download_voices import download_voice

REPO_ROOT = Path(__file__).resolve().parents[3]
DOCS_PATH = REPO_ROOT / "docs/tts/TTS-BENCHMARK.md"
KOKORO_DIR = REPO_ROOT / "data/models/kokoro"
PIPER_DIR = REPO_ROOT / "data/models/piper"
REPORTS_DIR = REPO_ROOT / "data/reports"

KOKORO_MODEL_URL = (
    "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx"
)
KOKORO_VOICES_URL = (
    "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin"
)

PIPER_VOICES = {
    "en": {"lang": "en", "voice": "en_US-lessac-medium"},
    "pt-BR": {"lang": "pt-BR", "voice": "pt_BR-faber-medium"},
}

KOKORO_VOICES = {
    "en": {"lang": "en-us", "voice": "af_sarah"},
    "pt-BR": {"lang": "pt-br", "voice": "pf_dora"},
}


def ensure_parent(path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)


def load_payload() -> dict:
    payload_path = Path(sys.argv[1]).resolve()
    with payload_path.open("r", encoding="utf-8") as handle:
        return json.load(handle)


def download_file(url: str, target_path: Path) -> None:
    ensure_parent(target_path)
    if target_path.exists():
        return
    urllib.request.urlretrieve(url, target_path)


def ensure_piper_voice(language: str) -> tuple[Path, str]:
    config = PIPER_VOICES[language]
    PIPER_DIR.mkdir(parents=True, exist_ok=True)
    download_voice(config["voice"], PIPER_DIR)
    model_path = PIPER_DIR / f"{config['voice']}.onnx"
    return model_path, config["voice"]


def ensure_kokoro_assets() -> tuple[Path, Path]:
    model_path = KOKORO_DIR / "kokoro-v1.0.onnx"
    voices_path = KOKORO_DIR / "voices-v1.0.bin"
    download_file(KOKORO_MODEL_URL, model_path)
    download_file(KOKORO_VOICES_URL, voices_path)
    return model_path, voices_path


def synthesize_piper(case: dict) -> dict:
    model_path, voice_name = ensure_piper_voice(case["language"])
    output_path = Path(case["outputPath"]).resolve()
    ensure_parent(output_path)

    start = perf_counter()
    voice = PiperVoice.load(model_path)
    with wave.open(str(output_path), "wb") as wav_file:
        voice.synthesize_wav(case["text"], wav_file)
    duration_ms = round((perf_counter() - start) * 1000, 2)

    return {
        "durationMs": duration_ms,
        "engine": "piper",
        "language": case["language"],
        "notes": "pipeline robusto, voz menos natural mas previsivel",
        "outputPath": str(output_path),
        "scenario": case["scenario"],
        "throughputMode": "single",
        "voice": case.get("voice") or voice_name,
    }


def synthesize_kokoro(case: dict) -> dict:
    model_path, voices_path = ensure_kokoro_assets()
    output_path = Path(case["outputPath"]).resolve()
    ensure_parent(output_path)

    config = KOKORO_VOICES[case["language"]]
    kokoro = Kokoro(str(model_path), str(voices_path))
    start = perf_counter()
    samples, sample_rate = kokoro.create(
        case["text"],
        voice=case.get("voice") or config["voice"],
        speed=1.0,
        lang=config["lang"],
    )
    sf.write(output_path, samples, sample_rate)
    duration_ms = round((perf_counter() - start) * 1000, 2)

    return {
        "durationMs": duration_ms,
        "engine": "kokoro",
        "language": case["language"],
        "notes": "voz mais natural, mas pipeline depende de assets adicionais",
        "outputPath": str(output_path),
        "scenario": case["scenario"],
        "throughputMode": "single",
        "voice": case.get("voice") or config["voice"],
    }


def synthesize_case(case: dict) -> dict:
    engine = case["engine"]
    if engine == "piper":
        return synthesize_piper(case)
    if engine == "kokoro":
        return synthesize_kokoro(case)
    raise ValueError(f"Unsupported engine: {engine}")


def render_markdown(results: list[dict]) -> str:
    lines = [
        "# TTS Benchmark",
        "",
        "- Ambiente: CPU local na WSL, sem API paga.",
        "- Engines validados: Piper e Kokoro-ONNX.",
        "- Cenarios: PT curto/medio/lote e EN curto/medio/lote.",
        "",
        "| Engine | Language | Scenario | Voice | Duration ms | Throughput | Output | Notes |",
        "| --- | --- | --- | --- | ---: | --- | --- | --- |",
    ]

    for result in results:
        lines.append(
            "| "
            + " | ".join(
                [
                    result["engine"],
                    result["language"],
                    result["scenario"],
                    result["voice"],
                    str(result["durationMs"]),
                    result["throughputMode"],
                    result["outputPath"],
                    result["notes"],
                ]
            )
            + " |"
        )

    lines.extend(
        [
            "",
            "## Leitura rapida",
            "",
            "- Piper: setup mais direto e previsivel.",
            "- Kokoro-ONNX: timbre mais natural, mas mais sensivel a assets e configuracao.",
            "- `batch` foi medido como 3 geracoes sequenciais do mesmo caso, mantendo o ultimo arquivo como artefato."
        ]
    )
    return "\n".join(lines)


def run_benchmark(payload: dict) -> dict:
    REPORTS_DIR.mkdir(parents=True, exist_ok=True)
    results: list[dict] = []

    for case in payload["cases"]:
        repeat_count = 3 if case["scenario"].endswith("batch") else 1
        batch_results = [synthesize_case(case) for _ in range(repeat_count)]
        result = dict(batch_results[-1])
        result["durationMs"] = round(sum(item["durationMs"] for item in batch_results), 2)
        result["throughputMode"] = "triple-pass" if repeat_count > 1 else "single"
        results.append(result)

    markdown = render_markdown(results)
    DOCS_PATH.write_text(markdown, encoding="utf-8")

    report_path = REPORTS_DIR / "tts-benchmark.json"
    report_path.write_text(json.dumps(results, indent=2), encoding="utf-8")

    return {
        "markdown": markdown,
        "reportPath": str(report_path),
        "results": results,
    }


def main() -> None:
    payload = load_payload()
    action = payload["action"]

    if action == "synthesize":
        result = synthesize_case(payload)
    elif action == "benchmark":
        result = run_benchmark(payload)
    else:
        raise ValueError(f"Unsupported action: {action}")

    print(json.dumps(result))


if __name__ == "__main__":
    main()
