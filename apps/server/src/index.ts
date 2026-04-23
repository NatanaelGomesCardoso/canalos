import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

import Fastify from "fastify";
import cors from "@fastify/cors";
import { z } from "zod";

import {
  createStoryboard,
  createStoryboardScene,
  deleteStoryboard,
  deleteStoryboardScene,
  ensureDatabase,
  exportStoryboardRenderJson,
  generateStoryboardFromScript,
  getSeedChannels,
  getSeedIdeas,
  getStoryboard,
  listCaptionRuns,
  listCodexJobs,
  listPromptLibraryEntries,
  listRenderJobs,
  listSceneTemplates,
  listStoryboards,
  listTtsRuns,
  runStoryboardAuthenticityCheck,
  updateStoryboard,
  updateStoryboardScene,
  regenerateStoryboardScenes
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

const storyboardCreateSchema = z.object({
  channelDnaSnapshot: z.record(z.string(), z.unknown()).nullable().optional(),
  language: z.string().default("pt-BR"),
  scriptText: z.string().optional(),
  sourceScriptId: z.string().nullable().optional(),
  targetDurationMs: z.number().int().positive().default(60000),
  targetPlatform: z.enum(["youtube_shorts", "tiktok", "youtube_long"]).default("youtube_shorts"),
  templateKey: z.string().default("history_drama"),
  title: z.string().min(1),
  visualStyleKey: z.string().optional()
});

const storyboardPatchSchema = z.object({
  language: z.string().optional(),
  status: z.enum(["draft", "ready", "archived"]).optional(),
  targetDurationMs: z.number().int().positive().optional(),
  targetPlatform: z.enum(["youtube_shorts", "tiktok", "youtube_long"]).optional(),
  templateKey: z.string().optional(),
  title: z.string().min(1).optional(),
  visualStyleKey: z.string().optional()
});

const sceneCreateSchema = z.object({
  assetCandidates: z.array(z.string()).optional(),
  assetRiskScore: z.number().min(0).max(100).optional(),
  beatLabel: z.string().optional(),
  cameraDirection: z.string().optional(),
  contrastScore: z.number().min(0).max(100).optional(),
  durationMs: z.number().int().positive().optional(),
  motionDirection: z.string().optional(),
  musicTags: z.array(z.string()).optional(),
  narrationText: z.string().optional(),
  objective: z.string().optional(),
  onScreenText: z.string().optional(),
  orderIndex: z.number().int().min(0).optional(),
  productionEffortScore: z.number().min(0).max(100).optional(),
  renderNotes: z.string().optional(),
  sceneTitle: z.string().optional(),
  sfxTags: z.array(z.string()).optional(),
  templateType: z.string().optional(),
  transitionIn: z.string().optional(),
  transitionOut: z.string().optional(),
  visualDescription: z.string().optional()
});

const scenePatchSchema = sceneCreateSchema.partial().extend({
  orderIndex: z.number().int().min(0).optional()
});

const autoStoryboardSchema = z.object({
  channelDnaSnapshot: z.record(z.string(), z.unknown()).nullable().optional(),
  scriptText: z.string().min(1)
});

const authenticitySchema = z.object({
  channelDna: z.record(z.string(), z.unknown()).nullable().optional(),
  priorHooks: z.array(z.string()).optional()
});

function buildKnowledgeSections() {
  const docs = [
    {
      slug: "overview",
      title: "Visao Geral do CanalOS",
      path: "docs/architecture/canalos-v2-overview.md"
    },
    {
      slug: "flow",
      title: "Fluxo Operacional",
      path: "docs/workflows/storyboard-to-render.md"
    },
    {
      slug: "storyboard-studio",
      title: "Storyboard Studio",
      path: "docs/architecture/storyboard-studio.md"
    },
    {
      slug: "prompt-library",
      title: "Prompt Library",
      path: "docs/prompts/prompt-library.md"
    },
    {
      slug: "authenticity-guard",
      title: "Authenticity Guard",
      path: "docs/architecture/authenticity-guard.md"
    },
    {
      slug: "audio-backbone",
      title: "Audio Backbone",
      path: "docs/audio/AUDIO-BACKBONE.md"
    },
    {
      slug: "do-dont",
      title: "Do / Don't",
      path: "docs/compliance/authenticity-checklist.md"
    },
    {
      slug: "insights",
      title: "Insights e Sugestoes",
      path: "docs/learnings/storyboard-insights.md"
    },
    {
      slug: "playbooks",
      title: "Playbooks por Canal",
      path: "docs/strategy/channel-dna-and-templates.md"
    },
    {
      slug: "faq",
      title: "FAQ Operacional",
      path: "docs/workflows/faq-operacional.md"
    }
  ];

  return docs.map((entry) => ({
    ...entry,
    content: readFileSync(`${paths.repoRoot}/${entry.path}`, "utf8")
  }));
}

export function buildServer() {
  const app = Fastify({ logger: false });

  ensureWorkspacePaths();
  ensureDatabase(paths.databasePath).close();

  void app.register(cors, {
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

  app.post("/tts/benchmark", async () => runTtsBenchmark());
  app.get("/tts/engines", async () => ({ engines: listTtsEngines() }));
  app.get("/tts/runs", async () => ({ runs: listTtsRuns(paths.databasePath) }));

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
    return await runCaptionTest({
      audioPath: body.audioPath ?? `${paths.outputTestDir}/piper-pt-short.wav`,
      language: body.language
    });
  });
  app.get("/caption/runs", async () => ({ runs: listCaptionRuns(paths.databasePath) }));

  app.post("/audio/import", async () => ({ entries: await importAudioInbox() }));
  app.get("/audio/library", async () => ({ entries: readAudioLibraryEntries() }));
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
  app.get("/render/jobs", async () => ({ jobs: listRenderJobs(paths.databasePath) }));

  app.get("/codex/ping", async () => pingCodex());
  app.get("/codex/jobs", async () => ({ jobs: listCodexJobs(paths.databasePath) }));
  app.post("/codex/run", async (request) => {
    const body = (request.body ?? {}) as { cwd?: string; profile?: string; prompt?: string };
    return await runCodexJob({
      cwd: body.cwd ?? paths.repoRoot,
      profile: body.profile,
      prompt: body.prompt ?? "Return a one-line status for CanalOS bootstrap."
    });
  });
  app.post("/codex/app-server/check", async () => checkCodexAppServer());
  app.post("/codex/app-server/generate-sdk", async () => generateCodexAppServerSdk({ experimental: true }));

  app.get("/bridge/task-contract", async () => buildBridgeTaskContract());
  app.post("/bridge/result-summary", async (request) => {
    const body = (request.body ?? {}) as { artifacts?: string[]; failures?: string[]; summary?: string };
    return summarizeBridgeResult({
      artifacts: body.artifacts ?? [],
      failures: body.failures ?? [],
      summary: body.summary ?? ""
    });
  });

  app.get("/api/storyboards", async () => ({ storyboards: listStoryboards(paths.databasePath) }));
  app.get("/api/storyboards/:id", async (request, reply) => {
    const payload = getStoryboard(paths.databasePath, (request.params as { id: string }).id);
    if (!payload) {
      reply.code(404);
      return { error: "storyboard_not_found" };
    }
    return payload;
  });
  app.post("/api/storyboards", async (request, reply) => {
    const input = storyboardCreateSchema.parse(request.body ?? {});
    const payload = createStoryboard(paths.databasePath, input);
    reply.code(201);
    return payload;
  });
  app.post("/api/storyboards/generate", async (request) => {
    const input = storyboardCreateSchema.parse(request.body ?? {});
    return generateStoryboardFromScript({
      channelDnaSnapshot: input.channelDnaSnapshot ?? null,
      language: input.language,
      scriptText: input.scriptText ?? input.title,
      sourceScriptId: input.sourceScriptId ?? null,
      targetDurationMs: input.targetDurationMs,
      targetPlatform: input.targetPlatform,
      templateKey: input.templateKey,
      title: input.title,
      visualStyleKey: input.visualStyleKey
    });
  });
  app.patch("/api/storyboards/:id", async (request, reply) => {
    const updated = updateStoryboard(
      paths.databasePath,
      (request.params as { id: string }).id,
      storyboardPatchSchema.parse(request.body ?? {})
    );
    if (!updated) {
      reply.code(404);
      return { error: "storyboard_not_found" };
    }
    return { storyboard: updated };
  });
  app.delete("/api/storyboards/:id", async (request, reply) => {
    const deleted = deleteStoryboard(paths.databasePath, (request.params as { id: string }).id);
    if (!deleted) {
      reply.code(404);
      return { error: "storyboard_not_found" };
    }
    return { deleted: true };
  });
  app.post("/api/storyboards/:id/scenes", async (request) => {
    return {
      scene: createStoryboardScene(
        paths.databasePath,
        (request.params as { id: string }).id,
        sceneCreateSchema.parse(request.body ?? {})
      )
    };
  });
  app.patch("/api/storyboards/:id/scenes/:sceneId", async (request, reply) => {
    const params = request.params as { id: string; sceneId: string };
    const updated = updateStoryboardScene(
      paths.databasePath,
      params.id,
      params.sceneId,
      scenePatchSchema.parse(request.body ?? {})
    );
    if (!updated) {
      reply.code(404);
      return { error: "scene_not_found" };
    }
    return { scene: updated };
  });
  app.delete("/api/storyboards/:id/scenes/:sceneId", async (request, reply) => {
    const params = request.params as { id: string; sceneId: string };
    const deleted = deleteStoryboardScene(paths.databasePath, params.id, params.sceneId);
    if (!deleted) {
      reply.code(404);
      return { error: "scene_not_found" };
    }
    return { deleted: true };
  });
  app.post("/api/storyboards/:id/auto-storyboard", async (request, reply) => {
    const params = request.params as { id: string };
    const result = regenerateStoryboardScenes(
      paths.databasePath,
      params.id,
      autoStoryboardSchema.parse(request.body ?? {})
    );
    if (!result) {
      reply.code(404);
      return { error: "storyboard_not_found" };
    }
    return result;
  });
  app.post("/api/storyboards/:id/export-render-json", async (request, reply) => {
    const payload = getStoryboard(paths.databasePath, (request.params as { id: string }).id);
    if (!payload) {
      reply.code(404);
      return { error: "storyboard_not_found" };
    }
    return exportStoryboardRenderJson(payload.storyboard, payload.scenes);
  });
  app.post("/api/storyboards/:id/authenticity-check", async (request, reply) => {
    const input = authenticitySchema.parse(request.body ?? {});
    const report = runStoryboardAuthenticityCheck(paths.databasePath, (request.params as { id: string }).id, input);
    if (!report) {
      reply.code(404);
      return { error: "storyboard_not_found" };
    }
    return report;
  });

  app.get("/api/storyboard-support/templates", async () => ({ templates: listSceneTemplates(paths.databasePath) }));
  app.get("/api/prompt-library", async () => ({ entries: listPromptLibraryEntries(paths.databasePath) }));
  app.get("/api/docs/knowledge", async () => ({
    sections: buildKnowledgeSections().map(({ content, ...section }) => ({
      ...section,
      excerpt: content.split("\n").slice(0, 6).join(" ").slice(0, 240)
    }))
  }));
  app.get("/api/docs/knowledge/:slug", async (request, reply) => {
    const section = buildKnowledgeSections().find(
      (entry) => entry.slug === (request.params as { slug: string }).slug
    );
    if (!section) {
      reply.code(404);
      return { error: "knowledge_section_not_found" };
    }
    return section;
  });

  return app;
}

async function startServer() {
  const app = buildServer();
  const port = Number(process.env.PORT ?? 4311);
  await app.listen({ host: "127.0.0.1", port });
  console.log(`CanalOS server listening on http://127.0.0.1:${port}`);
}

const isMain = process.argv[1] ? import.meta.url === pathToFileURL(process.argv[1]).href : false;
if (isMain) {
  await startServer();
}
