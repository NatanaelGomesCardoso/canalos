import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";

import { paths, timestampSlug } from "./paths.js";

export interface TtsSynthesisInput {
  engine: "kokoro" | "piper";
  language: "en" | "pt-BR";
  outputPath: string;
  scenario: string;
  text: string;
  voice?: string;
}

function runPythonTask(scriptName: string, payload: unknown): Promise<unknown> {
  const inputPath = resolve(paths.jobsDir, `${timestampSlug()}-${scriptName}.json`);
  writeFileSync(inputPath, JSON.stringify(payload, null, 2));

  return new Promise((resolvePromise, rejectPromise) => {
    const child = spawn(paths.venvPython, [resolve(paths.repoRoot, "packages/audio/py", scriptName), inputPath], {
      cwd: paths.repoRoot
    });

    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });
    child.on("close", (code) => {
      if (code === 0) {
        resolvePromise(stdout ? JSON.parse(stdout) : {});
        return;
      }

      rejectPromise(new Error(stderr || `${scriptName} failed with code ${code}`));
    });
  });
}

export async function synthesizeSpeech(input: TtsSynthesisInput) {
  return (await runPythonTask("tts_runner.py", {
    action: "synthesize",
    ...input
  })) as {
    durationMs: number;
    engine: string;
    language: string;
    outputPath: string;
    scenario: string;
    voice: string;
  };
}

export async function runTtsBenchmark() {
  return (await runPythonTask("tts_runner.py", {
    action: "benchmark",
    cases: [
      {
        engine: "piper",
        language: "pt-BR",
        outputPath: resolve(paths.outputTestDir, "piper-pt-short.wav"),
        scenario: "pt-short",
        text: "A guerra mais curta da historia durou menos tempo do que um cafe."
      },
      {
        engine: "piper",
        language: "pt-BR",
        outputPath: resolve(paths.outputTestDir, "piper-pt-medium.wav"),
        scenario: "pt-medium",
        text:
          "Imagine um rei que entrou numa guerra quase sem perceber. Em poucos minutos, tudo acabou, mas o episodio virou lenda."
      },
      {
        engine: "piper",
        language: "pt-BR",
        outputPath: resolve(paths.outputTestDir, "piper-pt-batch.wav"),
        scenario: "pt-batch",
        text:
          "Lote de teste em portugues. Gancho rapido. Desenvolvimento curto. Fecho com curiosidade."
      },
      {
        engine: "piper",
        language: "en",
        outputPath: resolve(paths.outputTestDir, "piper-en-short.wav"),
        scenario: "en-short",
        text: "The shortest war in history was over before most people heard about it."
      },
      {
        engine: "piper",
        language: "en",
        outputPath: resolve(paths.outputTestDir, "piper-en-medium.wav"),
        scenario: "en-medium",
        text:
          "A tiny conflict broke out, collapsed almost immediately, and still left behind one of the strangest stories in world history."
      },
      {
        engine: "piper",
        language: "en",
        outputPath: resolve(paths.outputTestDir, "piper-en-batch.wav"),
        scenario: "en-batch",
        text: "English batch test. Fast setup. One hook. One reveal. One closing line."
      },
      {
        engine: "kokoro",
        language: "pt-BR",
        outputPath: resolve(paths.outputTestDir, "kokoro-pt-short.wav"),
        scenario: "pt-short",
        text: "Se a Terra parasse por cinco segundos, o caos seria imediato."
      },
      {
        engine: "kokoro",
        language: "pt-BR",
        outputPath: resolve(paths.outputTestDir, "kokoro-pt-medium.wav"),
        scenario: "pt-medium",
        text:
          "Bastariam alguns segundos para carros, avioes e pessoas sentirem a diferenca brutal. O problema nao seria a pausa, mas a inercia."
      },
      {
        engine: "kokoro",
        language: "pt-BR",
        outputPath: resolve(paths.outputTestDir, "kokoro-pt-batch.wav"),
        scenario: "pt-batch",
        text:
          "Lote Kokoro em portugues. Pergunta forte. Consequencia fisica. Encerramento rapido."
      },
      {
        engine: "kokoro",
        language: "en",
        outputPath: resolve(paths.outputTestDir, "kokoro-en-short.wav"),
        scenario: "en-short",
        text: "What if the oceans rose by one meter overnight?"
      },
      {
        engine: "kokoro",
        language: "en",
        outputPath: resolve(paths.outputTestDir, "kokoro-en-medium.wav"),
        scenario: "en-medium",
        text:
          "Ports would flood first, roads would fail next, and millions of people would wake up inside a logistics crisis."
      },
      {
        engine: "kokoro",
        language: "en",
        outputPath: resolve(paths.outputTestDir, "kokoro-en-batch.wav"),
        scenario: "en-batch",
        text: "English Kokoro batch. Clear premise. Fast escalation. Short ending."
      }
    ]
  })) as {
    engines: Record<string, unknown>;
    markdown: string;
    reportPath: string;
    results: Array<Record<string, unknown>>;
  };
}
