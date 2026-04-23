import { describe, expect, it } from "vitest";

import { buildAudioLibraryEntry } from "../packages/audio/src/catalog.js";

describe("buildAudioLibraryEntry", () => {
  it("normalizes imported audio metadata for later reuse", () => {
    const entry = buildAudioLibraryEntry({
      attribution: "Public Domain Source",
      durationSeconds: 12.5,
      extension: ".wav",
      license: "Public Domain",
      originalPath: "/tmp/sfx/whoosh.wav",
      sourceName: "Manual Import",
      tags: ["sfx", "Transition", "impact"],
      title: "Whoosh"
    });

    expect(entry.kind).toBe("sfx");
    expect(entry.license).toBe("public-domain");
    expect(entry.sourceName).toBe("manual-import");
    expect(entry.platformSafety.youtube).toBe(true);
    expect(entry.platformRisk.youtube).toBe("safe");
    expect(entry.slug).toBe("whoosh");
    expect(entry.tags).toContain("impact");
    expect(entry.tags).toContain("public-domain");
  });

  it("marks unknown licenses for platform review instead of treating them as safe", () => {
    const entry = buildAudioLibraryEntry({
      durationSeconds: 30,
      extension: ".mp3",
      license: "Downloaded from social media",
      originalPath: "/tmp/music/bg.mp3",
      sourceName: "Loose file",
      tags: ["ambient"],
      title: "Background Music"
    });

    expect(entry.kind).toBe("music");
    expect(entry.license).toBe("restricted-review");
    expect(entry.platformSafety.instagram).toBe(false);
    expect(entry.platformRisk.tiktok).toBe("review");
  });
});
