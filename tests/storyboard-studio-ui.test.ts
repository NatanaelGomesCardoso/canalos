import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import React from "react";

import { StoryboardStudioPage } from "../apps/web/src/storyboard-ui.js";

describe("StoryboardStudioPage", () => {
  it("renders the three main modes and operational scene columns", () => {
    const html = renderToStaticMarkup(
      React.createElement(StoryboardStudioPage, {
        actionState: { error: null, loading: false },
        activeTab: "storyboard",
        promptSuggestions: [],
        storyboard: {
          scenes: [
            {
              assetRiskScore: 20,
              beatLabel: "Hook",
              cameraDirection: "push-in",
              contrastScore: 80,
              durationMs: 3000,
              id: "scene_1",
              motionDirection: "embers rising",
              musicTags: ["dark_strings"],
              narrationText: "Roma parecia eterna.",
              objective: "Abrir tensão",
              onScreenText: "Roma caiu?",
              orderIndex: 0,
              productionEffortScore: 40,
              renderNotes: "Contraste alto",
              sceneTitle: "Queda",
              sfxTags: ["rumble"],
              templateType: "hook",
              visualDescription: "Mapa queimando"
            }
          ],
          storyboard: {
            authenticitySnapshot: null,
            channelDnaSnapshot: null,
            id: "sb_1",
            language: "pt-BR",
            slug: "roma-caiu",
            status: "draft",
            targetDurationMs: 30000,
            targetPlatform: "youtube_shorts",
            templateKey: "history_drama",
            title: "Roma caiu",
            updatedAt: "2026-04-23T00:00:00.000Z",
            visualStyleKey: "dramatic-archive"
          }
        }
      })
    );

    expect(html).toContain("Roteiro");
    expect(html).toContain("Storyboard");
    expect(html).toContain("Render JSON");
    expect(html).toContain("Narracao");
    expect(html).toContain("Camera");
    expect(html).toContain("SFX");
    expect(html).toContain("JSON de render");
  });
});
