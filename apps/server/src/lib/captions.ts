import { resolve } from "node:path";

import { recordCaptionRun } from "@canalos/shared/jobs";

import { preparePythonTask, runPreparedPythonTask } from "./python-task.js";
import { paths, timestampSlug } from "./paths.js";

export async function runCaptionTest(input: { audioPath: string; language?: string }) {
  const jobId = `caption_${timestampSlug()}`;
  const startedAt = new Date().toISOString();
  const outputPath = resolve(paths.outputTestDir, "caption-test.json");
  const task = preparePythonTask("caption_runner.py", input, jobId);

  recordCaptionRun(paths.databasePath, {
    id: jobId,
    language: input.language ?? null,
    logPath: task.logPath,
    outputPath,
    payloadPath: task.payloadPath,
    sourceAudioPath: input.audioPath,
    startedAt,
    status: "running",
    summary: "Caption test em execucao",
    type: "caption"
  });

  try {
    const result = (await runPreparedPythonTask(task)) as {
      audioPath: string;
      durationMs: number;
      language: string;
      segments: unknown[];
    };
    recordCaptionRun(paths.databasePath, {
      completedAt: new Date().toISOString(),
      id: jobId,
      language: result.language,
      logPath: task.logPath,
      outputPath,
      payloadPath: task.payloadPath,
      sourceAudioPath: result.audioPath,
      startedAt,
      status: "completed",
      summary: `${result.segments.length} segmentos em ${Math.round(result.durationMs)} ms`,
      type: "caption"
    });
    return { id: jobId, outputPath, ...result };
  } catch (error) {
    recordCaptionRun(paths.databasePath, {
      completedAt: new Date().toISOString(),
      errorSummary: error instanceof Error ? error.message : String(error),
      id: jobId,
      language: input.language ?? null,
      logPath: task.logPath,
      outputPath,
      payloadPath: task.payloadPath,
      sourceAudioPath: input.audioPath,
      startedAt,
      status: "failed",
      summary: "Falha no caption test",
      type: "caption"
    });
    throw error;
  }
}
