import { randomUUID } from "node:crypto";

import { z } from "zod";

import { ensureDatabase } from "./database.js";

const nowIso = () => new Date().toISOString();

export const targetPlatformSchema = z.enum(["youtube_shorts", "tiktok", "youtube_long"]);
export const storyboardStatusSchema = z.enum(["draft", "ready", "archived"]);
export const riskLevelSchema = z.enum(["low", "medium", "high"]);
export const issueSeveritySchema = z.enum(["low", "medium", "high"]);

export const storyboardRecordSchema = z.object({
  id: z.string().min(1),
  projectId: z.string().nullable().optional(),
  workspaceId: z.string().nullable().optional(),
  channelId: z.string().nullable().optional(),
  channelProfileId: z.string().nullable().optional(),
  sourceScriptId: z.string().nullable().optional(),
  title: z.string().min(1),
  slug: z.string().min(1),
  language: z.string().min(2),
  targetPlatform: targetPlatformSchema,
  targetDurationMs: z.number().int().positive(),
  templateKey: z.string().min(1),
  visualStyleKey: z.string().min(1),
  channelDnaSnapshot: z.record(z.string(), z.unknown()).nullable(),
  authenticitySnapshot: z.record(z.string(), z.unknown()).nullable(),
  status: storyboardStatusSchema,
  createdAt: z.string().optional(),
  updatedAt: z.string().optional()
});

export const storyboardSceneRecordSchema = z.object({
  id: z.string().min(1),
  storyboardId: z.string().min(1),
  orderIndex: z.number().int().min(0),
  beatLabel: z.string().min(1),
  sceneTitle: z.string().min(1),
  objective: z.string().min(1),
  durationMs: z.number().int().positive(),
  narrationText: z.string().min(1),
  onScreenText: z.string().min(1),
  visualDescription: z.string().min(1),
  cameraDirection: z.string().min(1),
  motionDirection: z.string().min(1),
  transitionIn: z.string().min(1),
  transitionOut: z.string().min(1),
  sfxTags: z.array(z.string()),
  musicTags: z.array(z.string()),
  assetCandidates: z.array(z.string()),
  templateType: z.string().min(1),
  contrastScore: z.number().min(0).max(100),
  assetRiskScore: z.number().min(0).max(100),
  productionEffortScore: z.number().min(0).max(100),
  renderNotes: z.string().min(1),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional()
});

export const sceneTemplateSchema = z.object({
  id: z.string().min(1),
  key: z.string().min(1),
  name: z.string().min(1),
  description: z.string().min(1),
  category: z.string().min(1),
  defaultsJson: z.record(z.string(), z.unknown()),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional()
});

export const promptLibraryEntrySchema = z.object({
  id: z.string().min(1),
  key: z.string().min(1),
  title: z.string().min(1),
  category: z.string().min(1),
  providerHint: z.string().min(1),
  language: z.string().min(1),
  tags: z.array(z.string()),
  variablesSchema: z.object({
    type: z.literal("object"),
    required: z.array(z.string()).default([]),
    properties: z.record(z.string(), z.record(z.string(), z.unknown()))
  }),
  promptTemplate: z.string().min(1),
  outputFormatHint: z.string().min(1),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional()
});

export const authenticityIssueSchema = z.object({
  code: z.string().min(1),
  severity: issueSeveritySchema,
  message: z.string().min(1),
  sceneRefs: z.array(z.string())
});

export const authenticityReportSchema = z.object({
  id: z.string().min(1),
  storyboardId: z.string().min(1),
  riskScore: z.number().min(0).max(100),
  riskLevel: riskLevelSchema,
  issues: z.array(authenticityIssueSchema),
  suggestions: z.array(z.string()),
  publishBlock: z.boolean(),
  createdAt: z.string().optional()
});

export const renderStoryboardExportSchema = z.object({
  version: z.literal("1.0"),
  storyboardId: z.string().min(1),
  platform: targetPlatformSchema,
  targetDurationMs: z.number().int().positive(),
  templateKey: z.string().min(1),
  globalAudio: z.object({
    musicProfile: z.string().min(1),
    ducking: z.boolean()
  }),
  scenes: z.array(
    z.object({
      id: z.string().min(1),
      order: z.number().int().positive(),
      durationMs: z.number().int().positive(),
      visual: z.object({
        description: z.string().min(1),
        assetCandidates: z.array(z.string())
      }),
      text: z.object({
        onScreenText: z.string().min(1)
      }),
      camera: z.object({
        direction: z.string().min(1)
      }),
      motion: z.object({
        direction: z.string().min(1)
      }),
      audio: z.object({
        narrationText: z.string().min(1),
        sfxTags: z.array(z.string()),
        musicTags: z.array(z.string())
      }),
      transitions: z.object({
        in: z.string().min(1),
        out: z.string().min(1)
      }),
      notes: z.string().min(1)
    })
  )
});

export type StoryboardRecord = z.infer<typeof storyboardRecordSchema>;
export type StoryboardSceneRecord = z.infer<typeof storyboardSceneRecordSchema>;
export type SceneTemplateRecord = z.infer<typeof sceneTemplateSchema>;
export type PromptLibraryEntryRecord = z.infer<typeof promptLibraryEntrySchema>;
export type AuthenticityReportRecord = z.infer<typeof authenticityReportSchema>;
export type RenderStoryboardExport = z.infer<typeof renderStoryboardExportSchema>;

const templateSeeds: SceneTemplateRecord[] = [
  {
    id: "scene_template_history_clean",
    key: "history_clean",
    name: "History Clean",
    description: "Historia factual com progressao clara e visual arquivistico limpo.",
    category: "history",
    defaultsJson: {
      cameraDirection: "pan lateral suave",
      motionDirection: "parallax leve",
      musicTags: ["history_tension_clean"],
      onScreenPrefix: "Arquivo",
      transitionIn: "fade-up",
      transitionOut: "match-cut",
      visualStyleKey: "archive-clean"
    }
  },
  {
    id: "scene_template_history_drama",
    key: "history_drama",
    name: "History Drama",
    description: "Historia com contraste e dramatizacao editorial controlada.",
    category: "history",
    defaultsJson: {
      cameraDirection: "push-in lento",
      motionDirection: "embers rising",
      musicTags: ["history_drama_low"],
      onScreenPrefix: "Tensao",
      transitionIn: "hard-cut",
      transitionOut: "smoke-wipe",
      visualStyleKey: "dramatic-archive"
    }
  },
  {
    id: "scene_template_whatif_explainer",
    key: "whatif_explainer",
    name: "What If Explainer",
    description: "Explicacao especulativa com clareza e causalidade.",
    category: "whatif",
    defaultsJson: {
      cameraDirection: "center hold",
      motionDirection: "diagram drift",
      musicTags: ["future_question"],
      onScreenPrefix: "E se",
      transitionIn: "wipe-right",
      transitionOut: "wipe-left",
      visualStyleKey: "editorial-diagram"
    }
  },
  {
    id: "scene_template_whatif_tension",
    key: "whatif_tension",
    name: "What If Tension",
    description: "Especulacao com escalada de risco e tensão narrativa.",
    category: "whatif",
    defaultsJson: {
      cameraDirection: "orbital drift",
      motionDirection: "slow-zoom-out",
      musicTags: ["whatif_tension"],
      onScreenPrefix: "Colapso",
      transitionIn: "flash-cut",
      transitionOut: "blur-punch",
      visualStyleKey: "speculative-noir"
    }
  },
  {
    id: "scene_template_terror_whisper",
    key: "terror_whisper",
    name: "Terror Whisper",
    description: "Terror sussurrado com vazios, textura e silêncio tenso.",
    category: "terror",
    defaultsJson: {
      cameraDirection: "handheld slow creep",
      motionDirection: "shadow drift",
      musicTags: ["dark_ambient_whisper"],
      onScreenPrefix: "Nao olhe",
      transitionIn: "black-fade",
      transitionOut: "breath-cut",
      visualStyleKey: "shadow-grain"
    }
  },
  {
    id: "scene_template_pov_progression",
    key: "pov_progression",
    name: "POV Progression",
    description: "POV em progressao com passo a passo narrativo.",
    category: "pov",
    defaultsJson: {
      cameraDirection: "first-person glide",
      motionDirection: "forward-travel",
      musicTags: ["pov_rhythm"],
      onScreenPrefix: "POV",
      transitionIn: "snap-zoom",
      transitionOut: "swipe-up",
      visualStyleKey: "pov-editorial"
    }
  },
  {
    id: "scene_template_catalog_sequential",
    key: "catalog_sequential",
    name: "Catalog Sequential",
    description: "Catalogo sequencial orientado a comparacao e lista.",
    category: "catalog",
    defaultsJson: {
      cameraDirection: "static product frame",
      motionDirection: "card stack shift",
      musicTags: ["catalog_pulse"],
      onScreenPrefix: "Item",
      transitionIn: "slide-up",
      transitionOut: "slide-left",
      visualStyleKey: "catalog-clean"
    }
  }
];

const promptSeeds: PromptLibraryEntryRecord[] = [
  promptSeed("narration-google-tts-ptbr-terror", "Narracao PT-BR Terror", "narration", "google-tts", "pt-BR", ["tts", "terror"], ["topic", "tone", "emphasis_words"], "Crie uma narracao curta em PT-BR sobre {{topic}}. Tom: {{tone}}. Enfatize: {{emphasis_words}}. Entregue apenas o texto final pronto para TTS, sem instrucoes extras.", "plain-text"),
  promptSeed("narration-google-tts-ptbr-history", "Narracao PT-BR Historia", "narration", "google-tts", "pt-BR", ["tts", "history"], ["topic", "pacing", "target_audience"], "Escreva narracao PT-BR sobre {{topic}} para {{target_audience}}. Ritmo: {{pacing}}. Entregue em frases curtas, limpas e prontas para TTS.", "plain-text"),
  promptSeed("narration-google-tts-en-history", "Narration EN History", "narration", "google-tts", "en", ["tts", "history"], ["topic", "tone", "duration_seconds"], "Write an English narration about {{topic}} in a {{tone}} tone for {{duration_seconds}} seconds. Output only the final script.", "plain-text"),
  promptSeed("narration-google-tts-en-whatif", "Narration EN What If", "narration", "google-tts", "en", ["tts", "whatif"], ["topic", "twist", "target_audience"], "Write a what-if narration about {{topic}} with the twist {{twist}} for {{target_audience}}. Keep it punchy and TTS-ready.", "plain-text"),
  promptSeed("music-canva-suspense", "Music Canva Suspense", "music", "canva", "multi", ["music", "suspense"], ["music_role", "bpm_range", "tone"], "Generate a suspense music prompt for {{music_role}}. BPM range: {{bpm_range}}. Tone: {{tone}}. Output one operational prompt only.", "plain-text"),
  promptSeed("music-eleven-dark-ambient", "Music Eleven Dark Ambient", "music", "eleven", "multi", ["music", "ambient"], ["visual_style", "duration_seconds", "tone"], "Create a dark ambient music prompt for visual style {{visual_style}}, duration {{duration_seconds}} seconds, tone {{tone}}. Return only the prompt.", "plain-text"),
  promptSeed("sfx-eleven-impact", "SFX Eleven Impact", "sfx", "eleven", "multi", ["sfx", "impact"], ["sfx_event", "intensity"], "Create an SFX prompt for {{sfx_event}} with intensity {{intensity}}. Output one direct prompt, no explanation.", "plain-text"),
  promptSeed("sfx-canva-transition", "SFX Canva Transition", "sfx", "canva", "multi", ["sfx", "transition"], ["sfx_event", "tone"], "Write a transition SFX prompt for {{sfx_event}} with tone {{tone}}. Keep it operational.", "plain-text"),
  promptSeed("script-architect-pov", "Script Architect POV", "script", "generic", "multi", ["script", "pov"], ["niche", "platform", "twist"], "Create a POV short-form script for niche {{niche}} on {{platform}} with twist {{twist}}. Return hook, escalation and payoff only.", "markdown"),
  promptSeed("storyboard-director", "Storyboard Director", "storyboard", "generic", "multi", ["storyboard"], ["topic", "visual_style", "platform"], "Create a storyboard for {{topic}} using {{visual_style}} for {{platform}}. Return operational scene fields only.", "json"),
  promptSeed("authenticity-guard", "Authenticity Guard", "authenticity", "generic", "multi", ["authenticity", "qa"], ["topic", "compliance_focus", "channel_avatar"], "Audit a storyboard about {{topic}} with focus on {{compliance_focus}} for channel avatar {{channel_avatar}}. List concrete repetition risks and fixes.", "json"),
  promptSeed("niche-validator", "Niche Validator", "validation", "generic", "multi", ["niche", "validation"], ["niche", "platform", "target_audience"], "Validate niche {{niche}} for {{platform}} targeting {{target_audience}}. Return operational strengths, risks and one positioning angle.", "markdown"),
  promptSeed("asset-generator-spritesheet", "Asset Generator Spritesheet", "asset", "generic", "multi", ["asset", "spritesheet"], ["topic", "visual_style", "platform"], "Generate an asset prompt for a sprite sheet about {{topic}} in {{visual_style}} for {{platform}}. Return one direct prompt.", "plain-text")
];

export function getSeedSceneTemplates(): SceneTemplateRecord[] {
  return templateSeeds;
}

export function getSeedPromptLibraryEntries(): PromptLibraryEntryRecord[] {
  return promptSeeds;
}

function promptSeed(
  key: string,
  title: string,
  category: string,
  providerHint: string,
  language: string,
  tags: string[],
  required: string[],
  promptTemplate: string,
  outputFormatHint: string
): PromptLibraryEntryRecord {
  return {
    id: `prompt_${key}`,
    key,
    title,
    category,
    providerHint,
    language,
    tags,
    variablesSchema: {
      type: "object",
      required,
      properties: Object.fromEntries(required.map((item) => [item, { type: "string" }]))
    },
    promptTemplate,
    outputFormatHint
  };
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function splitScriptIntoBeats(scriptText: string): string[] {
  const cleaned = scriptText
    .replace(/\s+/g, " ")
    .trim()
    .split(/(?<=[.!?])\s+/)
    .map((segment) => segment.trim())
    .filter(Boolean);

  const beats = cleaned.length > 1 ? cleaned : scriptText.split(/[,;]\s+/).map((item) => item.trim()).filter(Boolean);
  return beats.slice(0, 8);
}

function scoreFromText(text: string, salt: number): number {
  const raw = Array.from(text).reduce((sum, char, index) => sum + char.charCodeAt(0) * (index + 1 + salt), 0);
  return 20 + (raw % 61);
}

function buildSceneText(beat: string, index: number, template: SceneTemplateRecord, language: string) {
  const label = index === 0 ? "Hook" : index === 1 ? "Setup" : index === 2 ? "Turn" : "Payoff";
  const prefix = String(template.defaultsJson.onScreenPrefix ?? "Beat");
  const beatCore = beat.replace(/[.!?]+$/g, "");
  return {
    beatLabel: label,
    sceneTitle: `${label}: ${beatCore.slice(0, 42)}`.trim(),
    objective:
      language.toLowerCase().startsWith("pt")
        ? `Avancar ${label.toLowerCase()} com contraste claro e proximo passo operacional.`
        : `Advance the ${label.toLowerCase()} with visible contrast and a concrete next beat.`,
    narrationText: beat,
    onScreenText: `${prefix}: ${beatCore.slice(0, 56)}`,
    visualDescription: `${beatCore}. Visual style ${template.defaultsJson.visualStyleKey ?? "editorial-clean"} with scene evidence tied to this beat.`,
    cameraDirection: String(template.defaultsJson.cameraDirection ?? "center hold"),
    motionDirection: String(template.defaultsJson.motionDirection ?? "subtle drift"),
    transitionIn: String(template.defaultsJson.transitionIn ?? "hard-cut"),
    transitionOut: String(template.defaultsJson.transitionOut ?? "fade-out"),
    templateType: index === 0 ? "hook" : index === 1 ? "setup" : index === 2 ? "turn" : "payoff",
    renderNotes:
      language.toLowerCase().startsWith("pt")
        ? "Usar texto curto, contraste de camada e asset verificavel."
        : "Keep text short, preserve contrast and use verifiable assets."
  };
}

function firstTemplateMusicTag(template: SceneTemplateRecord): string {
  const musicTags = template.defaultsJson.musicTags;
  return Array.isArray(musicTags) && typeof musicTags[0] === "string" ? musicTags[0] : "editorial_pulse";
}

function ensureSeeds(databasePath: string): void {
  const database = ensureDatabase(databasePath);
  const insertTemplate = database.prepare(
    `insert or ignore into scene_templates (id, key, name, description, category, defaults_json)
     values (?, ?, ?, ?, ?, ?)`
  );
  const insertPrompt = database.prepare(
    `insert or ignore into prompt_library_entries (
      id, key, title, category, provider_hint, language, tags_json, variables_schema_json, prompt_template, output_format_hint
    ) values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  for (const template of templateSeeds) {
    insertTemplate.run(
      template.id,
      template.key,
      template.name,
      template.description,
      template.category,
      JSON.stringify(template.defaultsJson)
    );
  }

  for (const prompt of promptSeeds) {
    insertPrompt.run(
      prompt.id,
      prompt.key,
      prompt.title,
      prompt.category,
      prompt.providerHint,
      prompt.language,
      JSON.stringify(prompt.tags),
      JSON.stringify(prompt.variablesSchema),
      prompt.promptTemplate,
      prompt.outputFormatHint
    );
  }

  database.close();
}

export function generateStoryboardFromScript(input: {
  channelDnaSnapshot?: Record<string, unknown> | null;
  language: string;
  scriptText: string;
  sourceScriptId?: string | null;
  targetDurationMs: number;
  targetPlatform: z.infer<typeof targetPlatformSchema>;
  templateKey: string;
  title: string;
  visualStyleKey?: string;
}): { storyboard: StoryboardRecord; scenes: StoryboardSceneRecord[] } {
  const template = templateSeeds.find((entry) => entry.key === input.templateKey) ?? templateSeeds[0]!;
  const beats = splitScriptIntoBeats(input.scriptText);
  const sceneCount = Math.max(3, Math.min(beats.length || 1, 6));
  const normalizedBeats = Array.from({ length: sceneCount }, (_, index) => beats[index] ?? beats.at(-1) ?? input.title);
  const baseDuration = Math.floor(input.targetDurationMs / sceneCount);
  const storyboardId = `storyboard_${randomUUID()}`;
  const createdAt = nowIso();

  const scenes = normalizedBeats.map((beat, index) => {
    const text = buildSceneText(beat, index, template, input.language);
    const durationMs = index === sceneCount - 1 ? input.targetDurationMs - (baseDuration * (sceneCount - 1)) : baseDuration;
    return storyboardSceneRecordSchema.parse({
      id: `scene_${randomUUID()}`,
      storyboardId,
      orderIndex: index,
      beatLabel: text.beatLabel,
      sceneTitle: text.sceneTitle,
      objective: text.objective,
      durationMs,
      narrationText: text.narrationText,
      onScreenText: text.onScreenText,
      visualDescription: text.visualDescription,
      cameraDirection: text.cameraDirection,
      motionDirection: text.motionDirection,
      transitionIn: text.transitionIn,
      transitionOut: text.transitionOut,
      sfxTags: [
        index === 0 ? "impact_rise" : index === sceneCount - 1 ? "resolve_hit" : "texture_transition"
      ],
      musicTags: [firstTemplateMusicTag(template)],
      assetCandidates: [
        slugify(beat).slice(0, 32) || `scene-${index + 1}`,
        `${template.key}-${index + 1}`
      ],
      templateType: text.templateType,
      contrastScore: scoreFromText(beat, 1),
      assetRiskScore: Math.min(100, Math.max(10, scoreFromText(beat, 2) - 10)),
      productionEffortScore: Math.min(100, Math.max(15, scoreFromText(beat, 3) - 5)),
      renderNotes: text.renderNotes,
      createdAt,
      updatedAt: createdAt
    });
  });

  const storyboard = storyboardRecordSchema.parse({
    id: storyboardId,
    sourceScriptId: input.sourceScriptId ?? null,
    title: input.title,
    slug: slugify(input.title) || storyboardId,
    language: input.language,
    targetPlatform: input.targetPlatform,
    targetDurationMs: input.targetDurationMs,
    templateKey: template.key,
    visualStyleKey: input.visualStyleKey ?? String(template.defaultsJson.visualStyleKey ?? "editorial-clean"),
    channelDnaSnapshot: input.channelDnaSnapshot ?? null,
    authenticitySnapshot: null,
    status: "draft",
    createdAt,
    updatedAt: createdAt
  });

  return { storyboard, scenes };
}

export function exportStoryboardRenderJson(
  storyboard: StoryboardRecord,
  scenes: StoryboardSceneRecord[]
): RenderStoryboardExport {
  const sorted = [...scenes].sort((left, right) => left.orderIndex - right.orderIndex);
  const exportPayload = renderStoryboardExportSchema.parse({
    version: "1.0",
    storyboardId: storyboard.id,
    platform: storyboard.targetPlatform,
    targetDurationMs: storyboard.targetDurationMs,
    templateKey: storyboard.templateKey,
    globalAudio: {
      musicProfile: sorted[0]?.musicTags[0] ?? "editorial_base",
      ducking: true
    },
    scenes: sorted.map((scene, index) => ({
      id: scene.id,
      order: index + 1,
      durationMs: scene.durationMs,
      visual: {
        description: scene.visualDescription,
        assetCandidates: scene.assetCandidates
      },
      text: {
        onScreenText: scene.onScreenText
      },
      camera: {
        direction: scene.cameraDirection
      },
      motion: {
        direction: scene.motionDirection
      },
      audio: {
        narrationText: scene.narrationText,
        sfxTags: scene.sfxTags,
        musicTags: scene.musicTags
      },
      transitions: {
        in: scene.transitionIn,
        out: scene.transitionOut
      },
      notes: scene.renderNotes
    }))
  });

  const totalDuration = exportPayload.scenes.reduce((sum, scene) => sum + scene.durationMs, 0);
  if (totalDuration !== storyboard.targetDurationMs) {
    throw new Error(`Render export duration mismatch: storyboard=${storyboard.targetDurationMs} scenes=${totalDuration}`);
  }

  return exportPayload;
}

export function renderPromptTemplate(
  entry: PromptLibraryEntryRecord,
  variables: Record<string, string | number | boolean | null | undefined>
): string {
  return entry.promptTemplate.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_, key: string) => {
    const value = variables[key];
    return value === undefined || value === null ? "" : String(value);
  });
}

export function assessStoryboardAuthenticity(
  storyboard: StoryboardRecord,
  scenes: StoryboardSceneRecord[],
  context?: {
    channelDna?: Record<string, unknown> | null;
    priorHooks?: string[];
  }
): AuthenticityReportRecord {
  const issues: AuthenticityReportRecord["issues"] = [];
  const suggestions = new Set<string>();
  const sceneRefs = scenes.map((scene) => scene.id);
  let riskScore = 14;

  const narrationTexts = scenes.map((scene) => scene.narrationText.toLowerCase());
  const uniqueNarrations = new Set(narrationTexts);
  if (uniqueNarrations.size <= Math.max(1, scenes.length - 2)) {
    riskScore += 16;
    issues.push({
      code: "repeated_scene_structure",
      severity: "medium",
      message: "As cenas repetem estrutura e formula de narracao em excesso.",
      sceneRefs
    });
    suggestions.add("Trocar a funcao narrativa de pelo menos duas cenas.");
  }

  const repeatedPhrase = narrationTexts.find((text, index) =>
    narrationTexts.findIndex((other) => other.slice(0, 28) === text.slice(0, 28)) !== index
  );
  if (repeatedPhrase) {
    riskScore += 18;
    issues.push({
      code: "repeated_opening_pattern",
      severity: "medium",
      message: "A abertura ou as frases-chave estao parecidas demais entre si.",
      sceneRefs: scenes.slice(0, Math.min(2, scenes.length)).map((scene) => scene.id)
    });
    suggestions.add("Reescrever o gancho inicial com imagem mental diferente.");
  }

  const cameraVariety = new Set(scenes.map((scene) => scene.cameraDirection.toLowerCase())).size;
  const motionVariety = new Set(scenes.map((scene) => scene.motionDirection.toLowerCase())).size;
  if (cameraVariety <= 2 || motionVariety <= 2) {
    riskScore += 14;
    issues.push({
      code: "low_camera_motion_variation",
      severity: "medium",
      message: "Camera e motion variam pouco e deixam o storyboard industrial demais.",
      sceneRefs
    });
    suggestions.add("Variar camera e motion no meio do fluxo para criar contraste.");
  }

  const templateTypes = new Set(scenes.map((scene) => scene.templateType)).size;
  if (templateTypes <= 2) {
    riskScore += 12;
    issues.push({
      code: "low_scene_type_variation",
      severity: "medium",
      message: "Pouca variacao de tipo de cena ao longo do storyboard.",
      sceneRefs
    });
    suggestions.add("Inserir pelo menos uma cena de contraste ou respiracao antes do payoff.");
  }

  if (storyboard.templateKey.includes("whatif") && !narrationTexts.some((text) => /mas|porem|however|but/.test(text))) {
    riskScore += 8;
    issues.push({
      code: "template_without_twist",
      severity: "low",
      message: "O template especulativo ficou linear demais e sem twist claro.",
      sceneRefs
    });
    suggestions.add("Adicionar uma virada explicita antes da resolucao.");
  }

  const averageContrast = scenes.reduce((sum, scene) => sum + scene.contrastScore, 0) / Math.max(1, scenes.length);
  if (averageContrast < 45) {
    riskScore += 10;
    issues.push({
      code: "low_narrative_contrast",
      severity: "medium",
      message: "Ha pouco contraste narrativo e visual entre os beats.",
      sceneRefs
    });
    suggestions.add("Aumentar o contraste entre setup, virada e payoff.");
  }

  const averageAssets = scenes.reduce((sum, scene) => sum + scene.assetCandidates.length, 0) / Math.max(1, scenes.length);
  if (averageAssets < 2) {
    riskScore += 9;
    issues.push({
      code: "low_visual_authorship_density",
      severity: "medium",
      message: "Baixa densidade de autoria visual e poucas pistas de asset por cena.",
      sceneRefs
    });
    suggestions.add("Adicionar assets candidatos mais especificos para reforcar autoria visual.");
  }

  if (context?.priorHooks?.some((hook) => narrationTexts[0]?.includes(hook.toLowerCase().slice(0, 20)))) {
    riskScore += 13;
    issues.push({
      code: "hook_overlap_with_history",
      severity: "high",
      message: "O gancho atual se aproxima demais de hooks anteriores do canal.",
      sceneRefs: scenes[0] ? [scenes[0].id] : []
    });
    suggestions.add("Trocar a primeira frase e o enquadramento de abertura.");
  }

  const preferredMotion = Array.isArray(context?.channelDna?.preferredMotion)
    ? (context?.channelDna?.preferredMotion as string[])
    : [];
  if (preferredMotion.length > 0 && scenes.every((scene) => preferredMotion.includes(scene.motionDirection))) {
    riskScore += 11;
    issues.push({
      code: "channel_dna_mismatch",
      severity: "medium",
      message: "O storyboard recicla demais o mesmo DNA do canal sem adicionar twist novo.",
      sceneRefs
    });
    suggestions.add("Quebrar o padrao do canal em pelo menos uma cena-chave.");
  }

  const boundedRisk = Math.min(100, Math.max(0, riskScore));
  const riskLevel = boundedRisk >= 70 ? "high" : boundedRisk >= 40 ? "medium" : "low";
  const publishBlock = boundedRisk >= 90 || issues.filter((issue) => issue.severity === "high").length >= 3;

  return authenticityReportSchema.parse({
    id: `auth_${randomUUID()}`,
    storyboardId: storyboard.id,
    riskScore: boundedRisk,
    riskLevel,
    issues,
    suggestions: Array.from(suggestions),
    publishBlock,
    createdAt: nowIso()
  });
}

export function listSceneTemplates(databasePath: string): SceneTemplateRecord[] {
  ensureSeeds(databasePath);
  const database = ensureDatabase(databasePath);
  const rows = database
    .prepare(
      `select
        id, key, name, description, category,
        defaults_json as defaultsJson,
        created_at as createdAt,
        updated_at as updatedAt
      from scene_templates
      order by key`
    )
    .all() as Array<{
    category: string;
    createdAt: string;
    defaultsJson: string;
    description: string;
    id: string;
    key: string;
    name: string;
    updatedAt: string;
  }>;
  database.close();
  return rows.map((row) =>
    sceneTemplateSchema.parse({
      ...row,
      defaultsJson: JSON.parse(row.defaultsJson) as Record<string, unknown>
    })
  );
}

export function listPromptLibraryEntries(databasePath: string): PromptLibraryEntryRecord[] {
  ensureSeeds(databasePath);
  const database = ensureDatabase(databasePath);
  const rows = database
    .prepare(
      `select
        id, key, title, category,
        provider_hint as providerHint,
        language,
        tags_json as tagsJson,
        variables_schema_json as variablesSchemaJson,
        prompt_template as promptTemplate,
        output_format_hint as outputFormatHint,
        created_at as createdAt,
        updated_at as updatedAt
      from prompt_library_entries
      order by category, title`
    )
    .all() as Array<{
    category: string;
    createdAt: string;
    id: string;
    key: string;
    language: string;
    outputFormatHint: string;
    promptTemplate: string;
    providerHint: string;
    tagsJson: string;
    title: string;
    updatedAt: string;
    variablesSchemaJson: string;
  }>;
  database.close();
  return rows.map((row) =>
    promptLibraryEntrySchema.parse({
      ...row,
      tags: JSON.parse(row.tagsJson) as string[],
      variablesSchema: JSON.parse(row.variablesSchemaJson) as PromptLibraryEntryRecord["variablesSchema"]
    })
  );
}

export function createStoryboard(databasePath: string, input: {
  channelDnaSnapshot?: Record<string, unknown> | null;
  language: string;
  scriptText?: string;
  sourceScriptId?: string | null;
  targetDurationMs: number;
  targetPlatform: StoryboardRecord["targetPlatform"];
  templateKey: string;
  title: string;
  visualStyleKey?: string;
}): { storyboard: StoryboardRecord; scenes: StoryboardSceneRecord[] } {
  ensureSeeds(databasePath);
  const database = ensureDatabase(databasePath);
  const createdAt = nowIso();
  const generated = input.scriptText
    ? generateStoryboardFromScript({
        channelDnaSnapshot: input.channelDnaSnapshot,
        language: input.language,
        scriptText: input.scriptText,
        sourceScriptId: input.sourceScriptId,
        targetDurationMs: input.targetDurationMs,
        targetPlatform: input.targetPlatform,
        templateKey: input.templateKey,
        title: input.title,
        visualStyleKey: input.visualStyleKey
      })
    : {
        storyboard: storyboardRecordSchema.parse({
          id: `storyboard_${randomUUID()}`,
          sourceScriptId: input.sourceScriptId ?? null,
          title: input.title,
          slug: slugify(input.title) || `storyboard-${Date.now()}`,
          language: input.language,
          targetPlatform: input.targetPlatform,
          targetDurationMs: input.targetDurationMs,
          templateKey: input.templateKey,
          visualStyleKey: input.visualStyleKey ?? "editorial-clean",
          channelDnaSnapshot: input.channelDnaSnapshot ?? null,
          authenticitySnapshot: null,
          status: "draft",
          createdAt,
          updatedAt: createdAt
        }),
        scenes: [] as StoryboardSceneRecord[]
      };

  database
    .prepare(
      `insert into storyboards (
        id, project_id, workspace_id, channel_id, channel_profile_id, source_script_id,
        title, slug, language, target_platform, target_duration_ms, template_key, visual_style_key,
        channel_dna_snapshot_json, authenticity_snapshot_json, status, created_at, updated_at
      ) values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      generated.storyboard.id,
      null,
      null,
      generated.storyboard.channelId ?? null,
      generated.storyboard.channelProfileId ?? null,
      generated.storyboard.sourceScriptId ?? null,
      generated.storyboard.title,
      generated.storyboard.slug,
      generated.storyboard.language,
      generated.storyboard.targetPlatform,
      generated.storyboard.targetDurationMs,
      generated.storyboard.templateKey,
      generated.storyboard.visualStyleKey,
      JSON.stringify(generated.storyboard.channelDnaSnapshot),
      JSON.stringify(generated.storyboard.authenticitySnapshot),
      generated.storyboard.status,
      generated.storyboard.createdAt ?? createdAt,
      generated.storyboard.updatedAt ?? createdAt
    );

  const insertScene = database.prepare(
    `insert into storyboard_scenes (
      id, storyboard_id, order_index, beat_label, scene_title, objective, duration_ms, narration_text,
      on_screen_text, visual_description, camera_direction, motion_direction, transition_in, transition_out,
      sfx_tags_json, music_tags_json, asset_candidates_json, template_type, contrast_score, asset_risk_score,
      production_effort_score, render_notes, created_at, updated_at
    ) values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  for (const scene of generated.scenes) {
    insertScene.run(
      scene.id,
      scene.storyboardId,
      scene.orderIndex,
      scene.beatLabel,
      scene.sceneTitle,
      scene.objective,
      scene.durationMs,
      scene.narrationText,
      scene.onScreenText,
      scene.visualDescription,
      scene.cameraDirection,
      scene.motionDirection,
      scene.transitionIn,
      scene.transitionOut,
      JSON.stringify(scene.sfxTags),
      JSON.stringify(scene.musicTags),
      JSON.stringify(scene.assetCandidates),
      scene.templateType,
      scene.contrastScore,
      scene.assetRiskScore,
      scene.productionEffortScore,
      scene.renderNotes,
      scene.createdAt ?? createdAt,
      scene.updatedAt ?? createdAt
    );
  }
  database.close();
  return generated;
}

function rowToStoryboard(row: Record<string, unknown>): StoryboardRecord {
  return storyboardRecordSchema.parse({
    id: row.id,
    projectId: row.projectId ?? null,
    workspaceId: row.workspaceId ?? null,
    channelId: row.channelId ?? null,
    channelProfileId: row.channelProfileId ?? null,
    sourceScriptId: row.sourceScriptId ?? null,
    title: row.title,
    slug: row.slug,
    language: row.language,
    targetPlatform: row.targetPlatform,
    targetDurationMs: row.targetDurationMs,
    templateKey: row.templateKey,
    visualStyleKey: row.visualStyleKey,
    channelDnaSnapshot: JSON.parse(String(row.channelDnaSnapshotJson ?? "null")) as Record<string, unknown> | null,
    authenticitySnapshot: JSON.parse(String(row.authenticitySnapshotJson ?? "null")) as Record<string, unknown> | null,
    status: row.status,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt
  });
}

function rowToScene(row: Record<string, unknown>): StoryboardSceneRecord {
  return storyboardSceneRecordSchema.parse({
    id: row.id,
    storyboardId: row.storyboardId,
    orderIndex: row.orderIndex,
    beatLabel: row.beatLabel,
    sceneTitle: row.sceneTitle,
    objective: row.objective,
    durationMs: row.durationMs,
    narrationText: row.narrationText,
    onScreenText: row.onScreenText,
    visualDescription: row.visualDescription,
    cameraDirection: row.cameraDirection,
    motionDirection: row.motionDirection,
    transitionIn: row.transitionIn,
    transitionOut: row.transitionOut,
    sfxTags: JSON.parse(String(row.sfxTagsJson ?? "[]")) as string[],
    musicTags: JSON.parse(String(row.musicTagsJson ?? "[]")) as string[],
    assetCandidates: JSON.parse(String(row.assetCandidatesJson ?? "[]")) as string[],
    templateType: row.templateType,
    contrastScore: row.contrastScore,
    assetRiskScore: row.assetRiskScore,
    productionEffortScore: row.productionEffortScore,
    renderNotes: row.renderNotes,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt
  });
}

export function listStoryboards(databasePath: string): StoryboardRecord[] {
  ensureSeeds(databasePath);
  const database = ensureDatabase(databasePath);
  const rows = database
    .prepare(
      `select
        id,
        project_id as projectId,
        workspace_id as workspaceId,
        channel_id as channelId,
        channel_profile_id as channelProfileId,
        source_script_id as sourceScriptId,
        title,
        slug,
        language,
        target_platform as targetPlatform,
        target_duration_ms as targetDurationMs,
        template_key as templateKey,
        visual_style_key as visualStyleKey,
        channel_dna_snapshot_json as channelDnaSnapshotJson,
        authenticity_snapshot_json as authenticitySnapshotJson,
        status,
        created_at as createdAt,
        updated_at as updatedAt
      from storyboards
      order by updated_at desc, created_at desc`
    )
    .all() as Array<Record<string, unknown>>;
  database.close();
  return rows.map(rowToStoryboard);
}

export function getStoryboard(databasePath: string, storyboardId: string): {
  storyboard: StoryboardRecord;
  scenes: StoryboardSceneRecord[];
  latestAuthenticityReport: AuthenticityReportRecord | null;
} | null {
  ensureSeeds(databasePath);
  const database = ensureDatabase(databasePath);
  const storyboardRow = database
    .prepare(
      `select
        id,
        project_id as projectId,
        workspace_id as workspaceId,
        channel_id as channelId,
        channel_profile_id as channelProfileId,
        source_script_id as sourceScriptId,
        title,
        slug,
        language,
        target_platform as targetPlatform,
        target_duration_ms as targetDurationMs,
        template_key as templateKey,
        visual_style_key as visualStyleKey,
        channel_dna_snapshot_json as channelDnaSnapshotJson,
        authenticity_snapshot_json as authenticitySnapshotJson,
        status,
        created_at as createdAt,
        updated_at as updatedAt
      from storyboards
      where id = ?`
    )
    .get(storyboardId) as Record<string, unknown> | undefined;

  if (!storyboardRow) {
    database.close();
    return null;
  }

  const sceneRows = database
    .prepare(
      `select
        id, storyboard_id as storyboardId, order_index as orderIndex, beat_label as beatLabel,
        scene_title as sceneTitle, objective, duration_ms as durationMs, narration_text as narrationText,
        on_screen_text as onScreenText, visual_description as visualDescription, camera_direction as cameraDirection,
        motion_direction as motionDirection, transition_in as transitionIn, transition_out as transitionOut,
        sfx_tags_json as sfxTagsJson, music_tags_json as musicTagsJson, asset_candidates_json as assetCandidatesJson,
        template_type as templateType, contrast_score as contrastScore, asset_risk_score as assetRiskScore,
        production_effort_score as productionEffortScore, render_notes as renderNotes, created_at as createdAt,
        updated_at as updatedAt
      from storyboard_scenes
      where storyboard_id = ?
      order by order_index asc, created_at asc`
    )
    .all(storyboardId) as Array<Record<string, unknown>>;

  const reportRow = database
    .prepare(
      `select
        id, storyboard_id as storyboardId, risk_score as riskScore, risk_level as riskLevel,
        issues_json as issuesJson, suggestions_json as suggestionsJson, publish_block as publishBlock,
        created_at as createdAt
      from authenticity_reports
      where storyboard_id = ?
      order by created_at desc
      limit 1`
    )
    .get(storyboardId) as Record<string, unknown> | undefined;
  database.close();

  return {
    storyboard: rowToStoryboard(storyboardRow),
    scenes: sceneRows.map(rowToScene),
    latestAuthenticityReport: reportRow
      ? authenticityReportSchema.parse({
          id: reportRow.id,
          storyboardId: reportRow.storyboardId,
          riskScore: reportRow.riskScore,
          riskLevel: reportRow.riskLevel,
          issues: JSON.parse(String(reportRow.issuesJson ?? "[]")) as AuthenticityReportRecord["issues"],
          suggestions: JSON.parse(String(reportRow.suggestionsJson ?? "[]")) as string[],
          publishBlock: Boolean(reportRow.publishBlock),
          createdAt: reportRow.createdAt
        })
      : null
  };
}

export function updateStoryboard(
  databasePath: string,
  storyboardId: string,
  patch: Partial<Pick<StoryboardRecord, "title" | "language" | "status" | "targetDurationMs" | "targetPlatform" | "templateKey" | "visualStyleKey">>
): StoryboardRecord | null {
  const current = getStoryboard(databasePath, storyboardId);
  if (!current) {
    return null;
  }

  const updated = storyboardRecordSchema.parse({
    ...current.storyboard,
    ...patch,
    slug: patch.title ? slugify(patch.title) || current.storyboard.slug : current.storyboard.slug,
    updatedAt: nowIso()
  });
  const database = ensureDatabase(databasePath);
  database
    .prepare(
      `update storyboards
      set title = ?, slug = ?, language = ?, target_platform = ?, target_duration_ms = ?,
          template_key = ?, visual_style_key = ?, status = ?, updated_at = ?
      where id = ?`
    )
    .run(
      updated.title,
      updated.slug,
      updated.language,
      updated.targetPlatform,
      updated.targetDurationMs,
      updated.templateKey,
      updated.visualStyleKey,
      updated.status,
      updated.updatedAt ?? nowIso(),
      storyboardId
    );
  database.close();
  return updated;
}

export function deleteStoryboard(databasePath: string, storyboardId: string): boolean {
  const database = ensureDatabase(databasePath);
  database.prepare("delete from authenticity_reports where storyboard_id = ?").run(storyboardId);
  database.prepare("delete from storyboard_scenes where storyboard_id = ?").run(storyboardId);
  const result = database.prepare("delete from storyboards where id = ?").run(storyboardId);
  database.close();
  return result.changes > 0;
}

export function createStoryboardScene(
  databasePath: string,
  storyboardId: string,
  input: Partial<Omit<StoryboardSceneRecord, "id" | "storyboardId" | "orderIndex">> & { orderIndex?: number }
): StoryboardSceneRecord {
  const current = getStoryboard(databasePath, storyboardId);
  if (!current) {
    throw new Error(`Storyboard ${storyboardId} not found`);
  }

  const orderIndex = input.orderIndex ?? current.scenes.length;
  const createdAt = nowIso();
  const scene = storyboardSceneRecordSchema.parse({
    id: `scene_${randomUUID()}`,
    storyboardId,
    orderIndex,
    beatLabel: input.beatLabel ?? "Custom",
    sceneTitle: input.sceneTitle ?? "Nova cena",
    objective: input.objective ?? "Definir objetivo operacional.",
    durationMs: input.durationMs ?? 3000,
    narrationText: input.narrationText ?? "Narracao pendente.",
    onScreenText: input.onScreenText ?? "Texto pendente",
    visualDescription: input.visualDescription ?? "Descricao visual pendente.",
    cameraDirection: input.cameraDirection ?? "center hold",
    motionDirection: input.motionDirection ?? "subtle drift",
    transitionIn: input.transitionIn ?? "hard-cut",
    transitionOut: input.transitionOut ?? "fade-out",
    sfxTags: input.sfxTags ?? [],
    musicTags: input.musicTags ?? [],
    assetCandidates: input.assetCandidates ?? [],
    templateType: input.templateType ?? "custom",
    contrastScore: input.contrastScore ?? 50,
    assetRiskScore: input.assetRiskScore ?? 30,
    productionEffortScore: input.productionEffortScore ?? 35,
    renderNotes: input.renderNotes ?? "Revisar antes do export.",
    createdAt,
    updatedAt: createdAt
  });

  const database = ensureDatabase(databasePath);
  database
    .prepare(
      `insert into storyboard_scenes (
        id, storyboard_id, order_index, beat_label, scene_title, objective, duration_ms, narration_text,
        on_screen_text, visual_description, camera_direction, motion_direction, transition_in, transition_out,
        sfx_tags_json, music_tags_json, asset_candidates_json, template_type, contrast_score, asset_risk_score,
        production_effort_score, render_notes, created_at, updated_at
      ) values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      scene.id,
      scene.storyboardId,
      scene.orderIndex,
      scene.beatLabel,
      scene.sceneTitle,
      scene.objective,
      scene.durationMs,
      scene.narrationText,
      scene.onScreenText,
      scene.visualDescription,
      scene.cameraDirection,
      scene.motionDirection,
      scene.transitionIn,
      scene.transitionOut,
      JSON.stringify(scene.sfxTags),
      JSON.stringify(scene.musicTags),
      JSON.stringify(scene.assetCandidates),
      scene.templateType,
      scene.contrastScore,
      scene.assetRiskScore,
      scene.productionEffortScore,
      scene.renderNotes,
      scene.createdAt ?? createdAt,
      scene.updatedAt ?? createdAt
    );
  database.close();
  return scene;
}

export function updateStoryboardScene(
  databasePath: string,
  storyboardId: string,
  sceneId: string,
  patch: Partial<StoryboardSceneRecord>
): StoryboardSceneRecord | null {
  const current = getStoryboard(databasePath, storyboardId)?.scenes.find((scene) => scene.id === sceneId);
  if (!current) {
    return null;
  }

  const updated = storyboardSceneRecordSchema.parse({
    ...current,
    ...patch,
    id: current.id,
    storyboardId: current.storyboardId,
    updatedAt: nowIso()
  });
  const database = ensureDatabase(databasePath);
  database
    .prepare(
      `update storyboard_scenes
      set order_index = ?, beat_label = ?, scene_title = ?, objective = ?, duration_ms = ?, narration_text = ?,
          on_screen_text = ?, visual_description = ?, camera_direction = ?, motion_direction = ?, transition_in = ?,
          transition_out = ?, sfx_tags_json = ?, music_tags_json = ?, asset_candidates_json = ?, template_type = ?,
          contrast_score = ?, asset_risk_score = ?, production_effort_score = ?, render_notes = ?, updated_at = ?
      where id = ? and storyboard_id = ?`
    )
    .run(
      updated.orderIndex,
      updated.beatLabel,
      updated.sceneTitle,
      updated.objective,
      updated.durationMs,
      updated.narrationText,
      updated.onScreenText,
      updated.visualDescription,
      updated.cameraDirection,
      updated.motionDirection,
      updated.transitionIn,
      updated.transitionOut,
      JSON.stringify(updated.sfxTags),
      JSON.stringify(updated.musicTags),
      JSON.stringify(updated.assetCandidates),
      updated.templateType,
      updated.contrastScore,
      updated.assetRiskScore,
      updated.productionEffortScore,
      updated.renderNotes,
      updated.updatedAt ?? nowIso(),
      sceneId,
      storyboardId
    );
  database.close();
  return updated;
}

export function deleteStoryboardScene(databasePath: string, storyboardId: string, sceneId: string): boolean {
  const database = ensureDatabase(databasePath);
  const result = database
    .prepare("delete from storyboard_scenes where id = ? and storyboard_id = ?")
    .run(sceneId, storyboardId);
  database.close();
  return result.changes > 0;
}

export function regenerateStoryboardScenes(
  databasePath: string,
  storyboardId: string,
  input: { scriptText: string; channelDnaSnapshot?: Record<string, unknown> | null }
): { storyboard: StoryboardRecord; scenes: StoryboardSceneRecord[] } | null {
  const current = getStoryboard(databasePath, storyboardId);
  if (!current) {
    return null;
  }

  const generated = generateStoryboardFromScript({
    channelDnaSnapshot: input.channelDnaSnapshot ?? current.storyboard.channelDnaSnapshot,
    language: current.storyboard.language,
    scriptText: input.scriptText,
    sourceScriptId: current.storyboard.sourceScriptId,
    targetDurationMs: current.storyboard.targetDurationMs,
    targetPlatform: current.storyboard.targetPlatform,
    templateKey: current.storyboard.templateKey,
    title: current.storyboard.title,
    visualStyleKey: current.storyboard.visualStyleKey
  });

  const database = ensureDatabase(databasePath);
  database.prepare("delete from storyboard_scenes where storyboard_id = ?").run(storyboardId);
  const insertScene = database.prepare(
    `insert into storyboard_scenes (
      id, storyboard_id, order_index, beat_label, scene_title, objective, duration_ms, narration_text,
      on_screen_text, visual_description, camera_direction, motion_direction, transition_in, transition_out,
      sfx_tags_json, music_tags_json, asset_candidates_json, template_type, contrast_score, asset_risk_score,
      production_effort_score, render_notes, created_at, updated_at
    ) values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );
  for (const scene of generated.scenes) {
    insertScene.run(
      scene.id,
      storyboardId,
      scene.orderIndex,
      scene.beatLabel,
      scene.sceneTitle,
      scene.objective,
      scene.durationMs,
      scene.narrationText,
      scene.onScreenText,
      scene.visualDescription,
      scene.cameraDirection,
      scene.motionDirection,
      scene.transitionIn,
      scene.transitionOut,
      JSON.stringify(scene.sfxTags),
      JSON.stringify(scene.musicTags),
      JSON.stringify(scene.assetCandidates),
      scene.templateType,
      scene.contrastScore,
      scene.assetRiskScore,
      scene.productionEffortScore,
      scene.renderNotes,
      scene.createdAt ?? nowIso(),
      scene.updatedAt ?? nowIso()
    );
  }
  database
    .prepare("update storyboards set channel_dna_snapshot_json = ?, updated_at = ? where id = ?")
    .run(JSON.stringify(input.channelDnaSnapshot ?? current.storyboard.channelDnaSnapshot), nowIso(), storyboardId);
  database.close();

  return {
    storyboard: {
      ...current.storyboard,
      channelDnaSnapshot: input.channelDnaSnapshot ?? current.storyboard.channelDnaSnapshot,
      updatedAt: nowIso()
    },
    scenes: generated.scenes.map((scene) => ({ ...scene, storyboardId }))
  };
}

export function runStoryboardAuthenticityCheck(
  databasePath: string,
  storyboardId: string,
  context?: { channelDna?: Record<string, unknown> | null; priorHooks?: string[] }
): AuthenticityReportRecord | null {
  const current = getStoryboard(databasePath, storyboardId);
  if (!current) {
    return null;
  }

  const report = assessStoryboardAuthenticity(current.storyboard, current.scenes, context);
  const database = ensureDatabase(databasePath);
  database
    .prepare(
      `insert into authenticity_reports (
        id, storyboard_id, risk_score, risk_level, issues_json, suggestions_json, publish_block, created_at
      ) values (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      report.id,
      report.storyboardId,
      report.riskScore,
      report.riskLevel,
      JSON.stringify(report.issues),
      JSON.stringify(report.suggestions),
      report.publishBlock ? 1 : 0,
      report.createdAt ?? nowIso()
    );
  database
    .prepare("update storyboards set authenticity_snapshot_json = ?, updated_at = ? where id = ?")
    .run(JSON.stringify(report), nowIso(), storyboardId);
  database.close();
  return report;
}
