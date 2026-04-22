import { describe, expect, it } from "vitest";

import { buildAudioLibraryEntry } from "../packages/audio/src/catalog.js";

describe("buildAudioLibraryEntry", () => {
  it("normalizes imported audio metadata for later reuse", () => {
    const entry = buildAudioLibraryEntry({
      attribution: "Public Domain Source",
      durationSeconds: 12.5,
      extension: ".wav",
      license: "public-domain",
      originalPath: "/tmp/sfx/whoosh.wav",
      sourceName: "manual-import",
      tags: ["sfx", "transition", "impact"],
      title: "Whoosh"
    });

    expect(entry.kind).toBe("sfx");
    expect(entry.platformSafety.youtube).toBe(true);
    expect(entry.slug).toBe("whoosh");
    expect(entry.tags).toContain("impact");
  });
});
