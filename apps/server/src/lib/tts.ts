import { existsSync } from "node:fs";
import { resolve } from "node:path";

import { recordTtsRun } from "@canalos/shared/jobs";

import { preparePythonTask, runPreparedPythonTask } from "./python-task.js";
import { paths, timestampSlug } from "./paths.js";

export interface TtsSynthesisInput {
  engine: "kokoro" | "piper";
  language: "en" | "pt-BR";
  outputPath: string;
  scenario: string;
  text: string;
  voice?: string;
}

export function listTtsEngines() {
  return [
    {
      id: "piper",
      languages: ["pt-BR", "en"],
      modelPaths: [
        resolve(paths.repoRoot, "data/models/piper/pt_BR-faber-medium.onnx"),
        resolve(paths.repoRoot, "data/models/piper/en_US-lessac-medium.onnx")
      ],
      available: [
        resolve(paths.repoRoot, "data/models/piper/pt_BR-faber-medium.onnx"),
        resolve(paths.repoRoot, "data/models/piper/en_US-lessac-medium.onnx")
      ].every((path) => existsSync(path))
    },
    {
      id: "kokoro",
      languages: ["pt-BR", "en"],
      modelPaths: [
        resolve(paths.repoRoot, "data/models/kokoro/kokoro-v1.0.onnx"),
        resolve(paths.repoRoot, "data/models/kokoro/voices-v1.0.bin")
      ],
      available: [
        resolve(paths.repoRoot, "data/models/kokoro/kokoro-v1.0.onnx"),
        resolve(paths.repoRoot, "data/models/kokoro/voices-v1.0.bin")
      ].every((path) => existsSync(path))
    }
  ];
}

export async function synthesizeSpeech(input: TtsSynthesisInput) {
  const jobId = `tts_${timestampSlug()}`;
  const startedAt = new Date().toISOString();
  const task = preparePythonTask("tts_runner.py", {
    action: "synthesize",
    ...input
  });
  recordTtsRun(paths.databasePath, {
    engine: input.engine,
    id: jobId,
    language: input.language,
    logPath: task.logPath,
    outputPath: input.outputPath,
    payloadPath: task.payloadPath,
    scenario: input.scenario,
    startedAt,
    status: "running",
    summary: "Sintese TTS em execucao",
    type: "tts"
  });

  try {
    const result = (await runPreparedPythonTask(task)) as {
      durationMs: number;
      engine: string;
      language: string;
      notes?: string;
      outputPath: string;
      scenario: string;
      voice: string;
    };
    recordTtsRun(paths.databasePath, {
      durationMs: Math.round(result.durationMs),
      engine: result.engine,
      id: jobId,
      language: result.language,
      logPath: task.logPath,
      notes: result.notes,
      outputPath: result.outputPath,
      payloadPath: task.payloadPath,
      scenario: result.scenario,
      startedAt,
      completedAt: new Date().toISOString(),
      status: "completed",
      summary: `TTS ${result.engine}/${result.language} gerou ${result.outputPath}`,
      type: "tts"
    });
    return { id: jobId, ...result };
  } catch (error) {
    recordTtsRun(paths.databasePath, {
      engine: input.engine,
      errorSummary: error instanceof Error ? error.message : String(error),
      id: jobId,
      language: input.language,
      logPath: task.logPath,
      outputPath: input.outputPath,
      payloadPath: task.payloadPath,
      scenario: input.scenario,
      startedAt,
      completedAt: new Date().toISOString(),
      status: "failed",
      summary: "Falha na sintese TTS",
      type: "tts"
    });
    throw error;
  }
}

export async function runTtsBenchmark() {
  const jobId = `tts_benchmark_${timestampSlug()}`;
  const startedAt = new Date().toISOString();
  const task = preparePythonTask("tts_runner.py", {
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
  });
  recordTtsRun(paths.databasePath, {
    engine: "benchmark",
    id: jobId,
    language: "multi",
    logPath: task.logPath,
    payloadPath: task.payloadPath,
    scenario: "benchmark",
    startedAt,
    status: "running",
    summary: "Benchmark TTS em execucao",
    type: "tts-benchmark"
  });

  try {
    const result = (await runPreparedPythonTask(task)) as {
      engines?: Record<string, unknown>;
      markdown: string;
      reportPath: string;
      results: Array<{
        durationMs?: number;
        engine?: string;
        language?: string;
        notes?: string;
        outputPath?: string;
        scenario?: string;
      }>;
    };
    const completedAt = new Date().toISOString();
    recordTtsRun(paths.databasePath, {
      durationMs: Math.round(
        result.results.reduce((sum, item) => sum + Number(item.durationMs ?? 0), 0)
      ),
      engine: "benchmark",
      id: jobId,
      language: "multi",
      logPath: task.logPath,
      outputPath: result.reportPath,
      payloadPath: task.payloadPath,
      scenario: "benchmark",
      startedAt,
      completedAt,
      status: "completed",
      summary: `Benchmark concluiu ${result.results.length} casos`,
      type: "tts-benchmark"
    });

    result.results.forEach((item, index) => {
      recordTtsRun(paths.databasePath, {
        durationMs: Math.round(Number(item.durationMs ?? 0)),
        engine: item.engine ?? "unknown",
        id: `${jobId}_${String(index + 1).padStart(2, "0")}`,
        language: item.language ?? "unknown",
        logPath: task.logPath,
        notes: item.notes ?? null,
        outputPath: item.outputPath ?? null,
        payloadPath: task.payloadPath,
        scenario: item.scenario ?? "benchmark-case",
        startedAt,
        completedAt,
        status: "completed",
        summary: `${item.engine ?? "tts"} ${item.language ?? ""} ${item.scenario ?? ""}`.trim(),
        type: "tts-case"
      });
    });

    return { id: jobId, ...result };
  } catch (error) {
    recordTtsRun(paths.databasePath, {
      engine: "benchmark",
      errorSummary: error instanceof Error ? error.message : String(error),
      id: jobId,
      language: "multi",
      logPath: task.logPath,
      payloadPath: task.payloadPath,
      scenario: "benchmark",
      startedAt,
      completedAt: new Date().toISOString(),
      status: "failed",
      summary: "Falha no benchmark TTS",
      type: "tts-benchmark"
    });
    throw error;
  }
}
