import Fastify from "fastify";
import cors from "@fastify/cors";

import {
  getSeedChannels,
  getSeedIdeas,
  ensureDatabase,
  listCaptionRuns,
  listCodexJobs,
  listRenderJobs,
  listTtsRuns
} from "@canalos/shared";
import { ffmpegBinary } from "@canalos/audio/ffmpeg";

import {
  importAudioInbox,
  readAudioLibraryEntries,
  runAudioMixTest,
  suggestAudioCatalog,
  writeAudioDocs
} from "./lib/audio.js";
import { buildBridgeTaskContract, summarizeBridgeResult } from "./lib/bridge.js";
import { runCaptionTest } from "./lib/captions.js";
import { checkCodexAppServer, generateCodexAppServerSdk } from "./lib/codex-app-server.js";
import { pingCodex, runCodexJob } from "./lib/codex.js";
import { ensureWorkspacePaths, paths } from "./lib/paths.js";
import { runRenderTest } from "./lib/render.js";
import { listTtsEngines, runTtsBenchmark, synthesizeSpeech } from "./lib/tts.js";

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

app.get("/tts/engines", async () => {
  return { engines: listTtsEngines() };
});

app.get("/tts/runs", async () => {
  return { runs: listTtsRuns(paths.databasePath) };
});

app.post("/tts/synthesize", async (request) => {
  const body = (request.body ?? {}) as {
    engine?: "kokoro" | "piper";
    language?: "en" | "pt-BR";
    outputPath?: string;
    scenario?: string;
    text?: string;
    voice?: string;
  };

  return await synthesizeSpeech({
    engine: body.engine ?? "piper",
    language: body.language ?? "pt-BR",
    outputPath: body.outputPath ?? `${paths.outputTestDir}/piper-pt-smoke.wav`,
    scenario: body.scenario ?? "manual-smoke",
    text: body.text ?? "CanalOS gerou esta narracao localmente, sem API paga.",
    voice: body.voice
  });
});

app.post("/caption/test", async (request) => {
  const body = (request.body ?? {}) as { audioPath?: string; language?: string };
  const audioPath = body.audioPath ?? `${paths.outputTestDir}/piper-pt-short.wav`;
  return await runCaptionTest({ audioPath, language: body.language });
});

app.get("/caption/runs", async () => {
  return { runs: listCaptionRuns(paths.databasePath) };
});

app.post("/audio/import", async () => {
  const entries = await importAudioInbox();
  return { entries };
});

app.get("/audio/library", async () => {
  return { entries: readAudioLibraryEntries() };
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

app.get("/render/jobs", async () => {
  return { jobs: listRenderJobs(paths.databasePath) };
});

app.get("/codex/ping", async () => {
  return await pingCodex();
});

app.get("/codex/jobs", async () => {
  return { jobs: listCodexJobs(paths.databasePath) };
});

app.post("/codex/run", async (request) => {
  const body = (request.body ?? {}) as { cwd?: string; profile?: string; prompt?: string };
  return await runCodexJob({
    cwd: body.cwd ?? paths.repoRoot,
    profile: body.profile,
    prompt: body.prompt ?? "Return a one-line status for CanalOS bootstrap."
  });
});

app.post("/codex/app-server/check", async () => {
  return await checkCodexAppServer();
});

app.post("/codex/app-server/generate-sdk", async () => {
  return await generateCodexAppServerSdk({ experimental: true });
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
