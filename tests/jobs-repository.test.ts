import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

import { describe, expect, it } from "vitest";

import { ensureDatabase } from "../packages/shared/src/database.js";
import {
  listCaptionRuns,
  listCodexJobs,
  listRenderJobs,
  listTtsRuns,
  recordCaptionRun,
  recordCodexJob,
  recordRenderJob,
  recordTtsRun
} from "../packages/shared/src/jobs.js";

describe("job repository", () => {
  it("persists operational job rows with artifacts, status, errors and timestamps", () => {
    const workspace = mkdtempSync(join(tmpdir(), "canalos-jobs-"));
    const databasePath = join(workspace, "test.sqlite");
    const startedAt = "2026-04-22T20:00:00.000Z";
    const completedAt = "2026-04-22T20:00:02.000Z";

    ensureDatabase(databasePath).close();

    recordTtsRun(databasePath, {
      completedAt,
      durationMs: 1234,
      engine: "piper",
      id: "tts_test",
      language: "pt-BR",
      logPath: "logs/jobs/tts.stderr.log",
      outputPath: "output/test/tts.wav",
      payloadPath: "logs/jobs/tts.json",
      scenario: "pt-short",
      startedAt,
      status: "completed",
      summary: "1 arquivo WAV gerado",
      type: "tts"
    });
    recordCaptionRun(databasePath, {
      completedAt,
      id: "caption_test",
      language: "pt",
      logPath: "logs/jobs/caption.stderr.log",
      outputPath: "output/test/caption-test.json",
      payloadPath: "logs/jobs/caption.json",
      sourceAudioPath: "output/test/tts.wav",
      startedAt,
      status: "completed",
      summary: "1 segmento",
      type: "caption"
    });
    recordRenderJob(databasePath, {
      completedAt,
      compositionId: "historia-curta",
      id: "render_test",
      logPath: "logs/jobs/render.stderr.log",
      outputPath: "output/test/render.mp4",
      payloadPath: "logs/jobs/render.render-props.json",
      startedAt,
      status: "completed",
      summary: "MP4 vertical gerado",
      type: "render"
    });
    recordCodexJob(databasePath, {
      completedAt,
      cwd: "/home/natan/code/canalos",
      id: "codex_test",
      lastMessagePath: "logs/codex/codex.last.txt",
      logPath: "logs/codex/codex.jsonl",
      outputPath: "logs/codex/codex.last.txt",
      prompt: "ping",
      startedAt,
      status: "failed",
      stderrPath: "logs/codex/codex.stderr.log",
      summary: "falhou sem segredo exposto",
      type: "codex-exec"
    });

    expect(existsSync(databasePath)).toBe(true);
    expect(listTtsRuns(databasePath)).toMatchObject([
      {
        id: "tts_test",
        logPath: "logs/jobs/tts.stderr.log",
        outputPath: "output/test/tts.wav",
        status: "completed",
        type: "tts"
      }
    ]);
    expect(listCaptionRuns(databasePath)).toMatchObject([
      {
        id: "caption_test",
        outputPath: "output/test/caption-test.json",
        sourceAudioPath: "output/test/tts.wav",
        status: "completed"
      }
    ]);
    expect(listRenderJobs(databasePath)).toMatchObject([
      {
        compositionId: "historia-curta",
        id: "render_test",
        outputPath: "output/test/render.mp4",
        status: "completed"
      }
    ]);
    expect(listCodexJobs(databasePath)).toMatchObject([
      {
        id: "codex_test",
        lastMessagePath: "logs/codex/codex.last.txt",
        status: "failed",
        summary: "falhou sem segredo exposto"
      }
    ]);

    rmSync(workspace, { force: true, recursive: true });
  });
});
