import { afterAll, beforeAll, describe, expect, it } from "vitest";

process.env.CANALOS_DATABASE_PATH = `/tmp/canalos-storyboard-api-${Date.now()}.sqlite`;

const { buildServer } = await import("../apps/server/src/index.js");

describe("storyboard api", () => {
  const app = buildServer();

  beforeAll(async () => {
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  it("creates a storyboard, lists it, exports render json and persists authenticity reports", async () => {
    const createResponse = await app.inject({
      method: "POST",
      url: "/api/storyboards",
      payload: {
        title: "Historia curta",
        language: "pt-BR",
        targetPlatform: "youtube_shorts",
        targetDurationMs: 30000,
        templateKey: "history_drama",
        scriptText: "Roma parecia eterna. Mas rachou por dentro. Quando as invasoes chegaram, o sistema ja estava exausto."
      }
    });

    expect(createResponse.statusCode).toBe(201);
    const created = createResponse.json() as {
      scenes: Array<{ id: string }>;
      storyboard: { id: string };
    };
    expect(created.scenes.length).toBeGreaterThan(0);

    const listResponse = await app.inject({ method: "GET", url: "/api/storyboards" });
    expect(listResponse.statusCode).toBe(200);
    expect((listResponse.json() as { storyboards: Array<{ id: string }> }).storyboards).toEqual(
      expect.arrayContaining([expect.objectContaining({ id: created.storyboard.id })])
    );

    const exportResponse = await app.inject({
      method: "POST",
      url: `/api/storyboards/${created.storyboard.id}/export-render-json`
    });
    expect(exportResponse.statusCode).toBe(200);
    expect(exportResponse.json()).toMatchObject({
      storyboardId: created.storyboard.id,
      version: "1.0"
    });

    const authenticityResponse = await app.inject({
      method: "POST",
      url: `/api/storyboards/${created.storyboard.id}/authenticity-check`,
      payload: {
        priorHooks: ["Roma parecia eterna"]
      }
    });
    expect(authenticityResponse.statusCode).toBe(200);
    expect(authenticityResponse.json()).toMatchObject({
      storyboardId: created.storyboard.id
    });
  });

  it("exposes prompt library and knowledge docs endpoints", async () => {
    const promptResponse = await app.inject({ method: "GET", url: "/api/prompt-library" });
    expect(promptResponse.statusCode).toBe(200);
    expect((promptResponse.json() as { entries: Array<{ key: string }> }).entries.length).toBeGreaterThanOrEqual(13);

    const docsResponse = await app.inject({ method: "GET", url: "/api/docs/knowledge" });
    expect(docsResponse.statusCode).toBe(200);
    expect((docsResponse.json() as { sections: Array<{ slug: string }> }).sections).toEqual(
      expect.arrayContaining([expect.objectContaining({ slug: "storyboard-studio" })])
    );
  });
});
