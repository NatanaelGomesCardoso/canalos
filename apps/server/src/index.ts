import Fastify from "fastify";
import cors from "@fastify/cors";

import { getSeedChannels, getSeedIdeas, ensureDatabase } from "../../../packages/shared/src/index.js";
import { ffmpegBinary } from "../../../packages/audio/src/ffmpeg.js";

import { importAudioInbox, runAudioMixTest, suggestAudioCatalog, writeAudioDocs } from "./lib/audio.js";
import { buildBridgeTaskContract, summarizeBridgeResult } from "./lib/bridge.js";
import { runCaptionTest } from "./lib/captions.js";
import { pingCodex, runCodexJob } from "./lib/codex.js";
import { ensureWorkspacePaths, paths } from "./lib/paths.js";
import { runRenderTest } from "./lib/render.js";
import { runTtsBenchmark } from "./lib/tts.js";

const app = Fastify({ logger: false });

ensureWorkspacePaths();
ensureDatabase(paths.databasePath).close();

await app.register(cors, {
  origin: true
});

app.get("/health", async () => {
  const database = ensureDatabase(paths.databasePath);
  const channelsCount = (
    database.prepare("select count(*) as count from channels").get() as { count: number }
  ).count;
  database.close();

  return {
    codexHome: paths.repoRoot,
    databasePath: paths.databasePath,
    ffmpegBinary,
    status: "ok",
    channelsCount
  };
});

app.get("/channels", async () => {
  return { channels: getSeedChannels() };
});

app.get("/ideas", async () => {
  return { ideas: getSeedIdeas() };
});

app.post("/tts/benchmark", async () => {
  const result = await runTtsBenchmark();
  return result;
});

app.post("/caption/test", async (request) => {
  const body = (request.body ?? {}) as { audioPath?: string; language?: string };
  const audioPath = body.audioPath ?? `${paths.outputTestDir}/piper-pt-short.wav`;
  return await runCaptionTest({ audioPath, language: body.language });
});

app.post("/audio/import", async () => {
  const entries = await importAudioInbox();
  return { entries };
});

app.post("/audio/suggest", async (request) => {
  const body = (request.body ?? {}) as { event?: string; mood?: string };
  return suggestAudioCatalog({
    event: body.event ?? "impact reveal",
    mood: body.mood ?? "ambient mystery"
  });
});

app.post("/audio/mix-test", async (request) => {
  const body = (request.body ?? {}) as {
    backgroundMusicPath?: string;
    sfxPath?: string;
    voicePath?: string;
  };

  const result = await runAudioMixTest({
    backgroundMusicPath: body.backgroundMusicPath ?? `${paths.audioLibraryDir}/fixture-ambient-track.wav`,
    sfxPath: body.sfxPath ?? `${paths.audioLibraryDir}/fixture-impact-sfx.wav`,
    voicePath: body.voicePath ?? `${paths.outputTestDir}/piper-pt-short.wav`
  });

  writeAudioDocs({
    importCount: 2,
    latestMixPath: result.outputPath,
    suggestedTrackCount: 1
  });

  return result;
});

app.post("/render/test", async (request) => {
  const body = (request.body ?? {}) as {
    compositionId?: "historia-curta" | "whatif-curto";
    scriptTitle?: string;
  };
  return await runRenderTest(body);
});

app.get("/codex/ping", async () => {
  return await pingCodex();
});

app.post("/codex/run", async (request) => {
  const body = (request.body ?? {}) as { cwd?: string; profile?: string; prompt?: string };
  return await runCodexJob({
    cwd: body.cwd ?? paths.repoRoot,
    profile: body.profile,
    prompt: body.prompt ?? "Return a one-line status for CanalOS bootstrap."
  });
});

app.get("/bridge/task-contract", async () => {
  return buildBridgeTaskContract();
});

app.post("/bridge/result-summary", async (request) => {
  const body = (request.body ?? {}) as {
    artifacts?: string[];
    failures?: string[];
    summary?: string;
  };

  return summarizeBridgeResult({
    artifacts: body.artifacts ?? [],
    failures: body.failures ?? [],
    summary: body.summary ?? ""
  });
});

const port = Number(process.env.PORT ?? 4311);
await app.listen({ host: "127.0.0.1", port });

console.log(`CanalOS server listening on http://127.0.0.1:${port}`);
