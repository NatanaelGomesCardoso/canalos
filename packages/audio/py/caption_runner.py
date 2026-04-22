from __future__ import annotations

import json
import sys
from pathlib import Path
from time import perf_counter

from faster_whisper import WhisperModel

REPO_ROOT = Path(__file__).resolve().parents[3]
DOCS_PATH = REPO_ROOT / "docs/captions/CAPTION-ENGINE.md"
MODELS_DIR = REPO_ROOT / "data/models/faster-whisper"
OUTPUT_PATH = REPO_ROOT / "output/test/caption-test.json"


def load_payload() -> dict:
    payload_path = Path(sys.argv[1]).resolve()
    with payload_path.open("r", encoding="utf-8") as handle:
        return json.load(handle)


def render_markdown(result: dict) -> str:
    return "\n".join(
        [
            "# Caption Engine",
            "",
            "- Engine: `faster-whisper` com modelo `tiny` em CPU.",
            f"- Audio analisado: `{result['audioPath']}`.",
            f"- Segmentos gerados: {len(result['segments'])}.",
            f"- Idioma detectado/forcado: `{result['language']}`.",
            f"- Tempo de execucao: {result['durationMs']} ms.",
            "",
            "## Saida",
            "",
            "- JSON bruto em `output/test/caption-test.json`.",
            "- Estrutura pronta para alimentar legendas dinamicas do Remotion."
        ]
    )


def main() -> None:
    payload = load_payload()
    audio_path = Path(payload["audioPath"]).resolve()
    language = payload.get("language")

    MODELS_DIR.mkdir(parents=True, exist_ok=True)

    start = perf_counter()
    model = WhisperModel("tiny", device="cpu", compute_type="int8", download_root=str(MODELS_DIR))
    segments, info = model.transcribe(
        str(audio_path),
        language=language,
        vad_filter=True,
    )
    segment_list = [
        {
            "endMs": round(segment.end * 1000),
            "startMs": round(segment.start * 1000),
            "text": segment.text.strip(),
        }
        for segment in segments
    ]
    duration_ms = round((perf_counter() - start) * 1000, 2)

    result = {
        "audioPath": str(audio_path),
        "durationMs": duration_ms,
        "language": language or info.language or "unknown",
        "segments": segment_list,
    }

    OUTPUT_PATH.write_text(json.dumps(result, indent=2), encoding="utf-8")
    DOCS_PATH.write_text(render_markdown(result), encoding="utf-8")

    print(json.dumps(result))


if __name__ == "__main__":
    main()
