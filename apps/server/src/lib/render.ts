import { spawn } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, extname, resolve } from "node:path";

import { recordRenderJob } from "@canalos/shared/jobs";

import { createAudioFixtures } from "./audio.js";
import { paths, timestampSlug } from "./paths.js";

interface CaptionCue {
  endMs: number;
  startMs: number;
  text: string;
}

function stageFile(jobId: string, inputPath: string, targetStem: string): string {
  const extension = extname(inputPath) || ".wav";
  const runtimeDir = resolve(paths.remotionPublicRuntimeDir, jobId);
  mkdirSync(runtimeDir, { recursive: true });

  const outputPath = resolve(runtimeDir, `${targetStem}${extension}`);
  copyFileSync(inputPath, outputPath);
  return `/runtime/${jobId}/${basename(outputPath)}`;
}

function loadCaptionCues(): CaptionCue[] {
  const captionPath = resolve(paths.outputTestDir, "caption-test.json");
  if (!existsSync(captionPath)) {
    return [{ endMs: 2200, startMs: 0, text: "CanalOS render sem legenda previa." }];
  }

  const payload = JSON.parse(readFileSync(captionPath, "utf8")) as { segments?: CaptionCue[] };
  return payload.segments?.length
    ? payload.segments
    : [{ endMs: 2200, startMs: 0, text: "Legenda vazia." }];
}

function resolveNarrationPath(): string {
  const candidates = [
    resolve(paths.outputTestDir, "piper-pt-short.wav"),
    resolve(paths.outputTestDir, "piper-pt-smoke.wav"),
    resolve(paths.outputTestDir, "kokoro-pt-short.wav"),
    resolve(paths.outputTestDir, "kokoro-en-smoke.wav")
  ];

  for (const candidate of candidates) {
    if (existsSync(candidate)) {
      return candidate;
    }
  }

  throw new Error("No narration WAV found in output/test.");
}

export async function runRenderTest(input?: {
  compositionId?: "historia-curta" | "whatif-curto";
  scriptTitle?: string;
}) {
  const jobId = `render_${timestampSlug()}`;
  const startedAt = new Date().toISOString();
  const compositionId = input?.compositionId ?? "historia-curta";
  const logPath = resolve(paths.jobsDir, `${jobId}.stderr.log`);
  let propsPath: string | null = null;
  let outputPath: string | null = null;
  recordRenderJob(paths.databasePath, {
    compositionId,
    id: jobId,
    logPath,
    startedAt,
    status: "running",
    summary: "Render test em preparacao",
    type: "render"
  });

  try {
    const narrationSource = resolveNarrationPath();
    const fixtures = await createAudioFixtures();
    const runtimeDir = resolve(paths.remotionPublicRuntimeDir, jobId);
    mkdirSync(runtimeDir, { recursive: true });

    const props = {
      backgroundMusicPath: stageFile(jobId, fixtures.musicPath, "background"),
      captions: loadCaptionCues(),
      compositionId,
      narrationPath: stageFile(jobId, narrationSource, "narration"),
      scriptTitle: input?.scriptTitle ?? "CanalOS Render Test",
      segments:
        compositionId === "whatif-curto"
          ? [
              "What if one local pipeline could run four channels?",
              "The MVP stitches script, voice, captions, audio, and render.",
              "This MP4 is the vertical proof."
            ]
          : [
              "Gancho curto com curiosidade.",
              "Narração local, legenda local e audio local.",
              "Render final em 1080x1920."
            ],
      sfx: [
        {
          atMs: 700,
          path: stageFile(jobId, fixtures.sfxPath, "impact"),
          volume: 0.35
        }
      ],
      visualAssets: []
    };

    propsPath = resolve(paths.jobsDir, `${jobId}.render-props.json`);
    outputPath = resolve(paths.outputTestDir, `${jobId}.mp4`);
    writeFileSync(propsPath, JSON.stringify(props, null, 2));
    const renderPropsPath = propsPath;
    const renderOutputPath = outputPath;
    recordRenderJob(paths.databasePath, {
      compositionId,
      id: jobId,
      logPath,
      outputPath: renderOutputPath,
      payloadPath: renderPropsPath,
      startedAt,
      status: "running",
      summary: "Render Remotion em execucao",
      type: "render"
    });

    await new Promise<void>((resolvePromise, rejectPromise) => {
      const child = spawn(
        "pnpm",
        [
          "exec",
          "remotion",
          "render",
          "src/index.tsx",
          compositionId,
          renderOutputPath,
          `--props=${renderPropsPath}`
        ],
        {
          cwd: paths.remotionRoot,
          env: process.env,
          stdio: ["ignore", "pipe", "pipe"]
        }
      );

      let stderr = "";
      child.stdout.on("data", () => {
        // Progress is visible in the command logs when needed.
      });
      child.stderr.on("data", (chunk) => {
        stderr += chunk.toString();
      });
      child.on("close", (code) => {
        writeFileSync(logPath, stderr);
        if (code === 0) {
          resolvePromise();
          return;
        }

        rejectPromise(new Error(stderr || `Remotion render exited with code ${code}`));
      });
    });

    recordRenderJob(paths.databasePath, {
      completedAt: new Date().toISOString(),
      compositionId,
      id: jobId,
      logPath,
      outputPath: renderOutputPath,
      payloadPath: renderPropsPath,
      startedAt,
      status: "completed",
      summary: `Render ${compositionId} gerou ${outputPath}`,
      type: "render"
    });

    return {
      compositionId,
      id: jobId,
      logPath,
      outputPath: renderOutputPath,
      propsPath: renderPropsPath,
      runtimeDir
    };
  } catch (error) {
    recordRenderJob(paths.databasePath, {
      completedAt: new Date().toISOString(),
      compositionId,
      errorSummary: error instanceof Error ? error.message : String(error),
      id: jobId,
      logPath,
      outputPath,
      payloadPath: propsPath,
      startedAt,
      status: "failed",
      summary: "Falha no render test",
      type: "render"
    });
    throw error;
  }
}
