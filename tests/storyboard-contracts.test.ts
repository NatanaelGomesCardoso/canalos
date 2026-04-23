import { describe, expect, it } from "vitest";

import {
  authenticityReportSchema,
  assessStoryboardAuthenticity,
  exportStoryboardRenderJson,
  generateStoryboardFromScript,
  promptLibraryEntrySchema,
  renderPromptTemplate,
  renderStoryboardExportSchema,
  storyboardRecordSchema,
  storyboardSceneRecordSchema
} from "../packages/shared/src/storyboards.js";

describe("storyboard schemas", () => {
  it("accepts stable storyboard, scene, prompt, authenticity and render contracts", () => {
    const storyboard = storyboardRecordSchema.parse({
      id: "sb_history",
      sourceScriptId: "script_1",
      title: "Roma caiu?",
      slug: "roma-caiu",
      language: "pt-BR",
      targetPlatform: "youtube_shorts",
      targetDurationMs: 60000,
      templateKey: "history_drama",
      visualStyleKey: "dramatic-archive",
      channelDnaSnapshot: { hookStyle: "question" },
      authenticitySnapshot: { riskLevel: "medium" },
      status: "draft",
      createdAt: "2026-04-23T00:00:00.000Z",
      updatedAt: "2026-04-23T00:00:00.000Z"
    });

    const scene = storyboardSceneRecordSchema.parse({
      id: "scene_1",
      storyboardId: storyboard.id,
      orderIndex: 0,
      beatLabel: "Hook",
      sceneTitle: "Queda de Roma",
      objective: "Abrir com tensão histórica",
      durationMs: 3500,
      narrationText: "Roma não caiu em um só dia.",
      onScreenText: "Roma caiu de uma vez?",
      visualDescription: "Mapa antigo em chamas com textura de pergaminho.",
      cameraDirection: "push-in lento",
      motionDirection: "fumaça subindo",
      transitionIn: "hard-cut",
      transitionOut: "smoke-wipe",
      sfxTags: ["rumble_low"],
      musicTags: ["suspense_strings"],
      assetCandidates: ["roman-map", "embers-overlay"],
      templateType: "hook",
      contrastScore: 78,
      assetRiskScore: 20,
      productionEffortScore: 45,
      renderNotes: "Priorizar contraste alto"
    });

    const prompt = promptLibraryEntrySchema.parse({
      id: "prompt_1",
      key: "narration-google-tts-ptbr-history",
      title: "Narracao PT-BR Historia",
      category: "narration",
      providerHint: "google-tts",
      language: "pt-BR",
      tags: ["history", "tts"],
      variablesSchema: {
        type: "object",
        required: ["topic"],
        properties: {
          topic: { type: "string" }
        }
      },
      promptTemplate: "Fale sobre {{topic}} com tom historico.",
      outputFormatHint: "plain-text",
      createdAt: "2026-04-23T00:00:00.000Z",
      updatedAt: "2026-04-23T00:00:00.000Z"
    });

    const report = authenticityReportSchema.parse({
      id: "report_1",
      storyboardId: storyboard.id,
      riskScore: 67,
      riskLevel: "medium",
      issues: [
        {
          code: "repeated_opening_pattern",
          severity: "medium",
          message: "Aberturas parecidas demais.",
          sceneRefs: [scene.id]
        }
      ],
      suggestions: ["Trocar o padrão de abertura."],
      publishBlock: false,
      createdAt: "2026-04-23T00:00:00.000Z"
    });

    const renderExport = renderStoryboardExportSchema.parse({
      version: "1.0",
      storyboardId: storyboard.id,
      platform: "youtube_shorts",
      targetDurationMs: 60000,
      templateKey: "history_drama",
      globalAudio: {
        musicProfile: "suspense_strings",
        ducking: true
      },
      scenes: [
        {
          id: scene.id,
          order: 1,
          durationMs: 3500,
          visual: { description: scene.visualDescription, assetCandidates: scene.assetCandidates },
          text: { onScreenText: scene.onScreenText },
          camera: { direction: scene.cameraDirection },
          motion: { direction: scene.motionDirection },
          audio: {
            narrationText: scene.narrationText,
            sfxTags: scene.sfxTags,
            musicTags: scene.musicTags
          },
          transitions: { in: scene.transitionIn, out: scene.transitionOut },
          notes: scene.renderNotes
        }
      ]
    });

    expect(storyboard.slug).toBe("roma-caiu");
    expect(scene.templateType).toBe("hook");
    expect(prompt.category).toBe("narration");
    expect(report.riskLevel).toBe("medium");
    expect(renderExport.scenes[0]?.order).toBe(1);
  });
});

describe("storyboard generator and exports", () => {
  it("generates deterministic operational scenes from script input", () => {
    const result = generateStoryboardFromScript({
      language: "pt-BR",
      scriptText:
        "Roma parecia eterna. Mas rachou por dentro. Quando as invasoes chegaram, o sistema ja estava exausto.",
      targetDurationMs: 30000,
      targetPlatform: "youtube_shorts",
      templateKey: "history_drama",
      title: "Como Roma rachou"
    });

    expect(result.storyboard.templateKey).toBe("history_drama");
    expect(result.scenes.length).toBeGreaterThanOrEqual(3);
    expect(result.scenes.every((scene) => scene.durationMs > 0)).toBe(true);
    expect(result.scenes[0]?.beatLabel).toBeTruthy();
    expect(result.scenes[0]?.visualDescription).toContain("Roma");
  });

  it("exports stable render json with ordered scenes and consistent total duration", () => {
    const generated = generateStoryboardFromScript({
      language: "en",
      scriptText:
        "History remembers the invasion. It forgets the fatigue, the bureaucracy, and the slow loss of confidence.",
      targetDurationMs: 24000,
      targetPlatform: "youtube_shorts",
      templateKey: "history_clean",
      title: "Why empires decay"
    });

    const exported = exportStoryboardRenderJson(generated.storyboard, generated.scenes);

    expect(exported.version).toBe("1.0");
    expect(exported.scenes.map((scene) => scene.order)).toEqual([1, 2, 3]);
    expect(exported.scenes.reduce((sum, scene) => sum + scene.durationMs, 0)).toBe(
      generated.storyboard.targetDurationMs
    );
  });
});

describe("prompt library and authenticity guard", () => {
  it("renders seeded prompt templates with explicit variables", () => {
    const rendered = renderPromptTemplate(
      {
        id: "prompt_2",
        key: "storyboard-director",
        title: "Storyboard Director",
        category: "storyboard",
        providerHint: "generic",
        language: "en",
        tags: ["storyboard"],
        variablesSchema: {
          type: "object",
          required: ["topic", "visual_style"],
          properties: {
            topic: { type: "string" },
            visual_style: { type: "string" }
          }
        },
        promptTemplate: "Build a storyboard about {{topic}} using {{visual_style}}.",
        outputFormatHint: "json",
        createdAt: "2026-04-23T00:00:00.000Z",
        updatedAt: "2026-04-23T00:00:00.000Z"
      },
      {
        topic: "the fall of an empire",
        visual_style: "archival drama"
      }
    );

    expect(rendered).toContain("the fall of an empire");
    expect(rendered).toContain("archival drama");
  });

  it("flags industrial repetition and low variation in authenticity analysis", () => {
    const generated = generateStoryboardFromScript({
      language: "pt-BR",
      scriptText:
        "Imagine se nada mudasse. Imagine se nada mudasse. Imagine se nada mudasse. Imagine se nada mudasse.",
      targetDurationMs: 20000,
      targetPlatform: "youtube_shorts",
      templateKey: "whatif_tension",
      title: "Nada muda"
    });

    const report = assessStoryboardAuthenticity(generated.storyboard, generated.scenes, {
      priorHooks: ["Imagine se nada mudasse"],
      channelDna: { preferredMotion: ["slow-zoom-out"] }
    });

    expect(report.riskScore).toBeGreaterThanOrEqual(60);
    expect(report.issues.some((issue) => issue.code === "repeated_opening_pattern")).toBe(true);
    expect(report.suggestions.length).toBeGreaterThan(0);
  });
});
