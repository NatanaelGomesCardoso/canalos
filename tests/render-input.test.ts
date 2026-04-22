import { describe, expect, it } from "vitest";

import { normalizeRenderPayload } from "../packages/remotion/src/contracts.js";

describe("normalizeRenderPayload", () => {
  it("fills optional media arrays and keeps vertical video defaults", () => {
    const normalized = normalizeRenderPayload({
      captions: [{ endMs: 1000, startMs: 0, text: "Linha 1" }],
      compositionId: "historia-curta",
      narrationPath: "/tmp/narration.wav",
      scriptTitle: "Teste",
      segments: ["Abertura", "Conclusao"]
    });

    expect(normalized.fps).toBe(30);
    expect(normalized.height).toBe(1920);
    expect(normalized.width).toBe(1080);
    expect(normalized.backgroundMusicPath).toBeNull();
    expect(normalized.sfx).toEqual([]);
    expect(normalized.visualAssets).toEqual([]);
  });
});
