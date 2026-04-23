import { describe, expect, it } from "vitest";

import { resolveFfmpegBinary } from "../packages/audio/src/ffmpeg.js";

describe("resolveFfmpegBinary", () => {
  it("prefers an explicit executable, then bundled, repo fallback and host ffmpeg", () => {
    const checked: string[] = [];
    const result = resolveFfmpegBinary({
      bundledPath: "/opt/ffmpeg-static/ffmpeg",
      envPath: "/custom/ffmpeg",
      hostPath: "/usr/bin/ffmpeg",
      isExecutable: (candidate) => {
        checked.push(candidate);
        return candidate === "/custom/ffmpeg";
      },
      repoFallbackPath: "/repo/data/bin/ffmpeg"
    });

    expect(result).toBe("/custom/ffmpeg");
    expect(checked).toEqual(["/custom/ffmpeg"]);
  });

  it("reports all checked locations when no FFmpeg binary is executable", () => {
    expect(() =>
      resolveFfmpegBinary({
        bundledPath: "",
        envPath: "",
        hostPath: "",
        isExecutable: () => false,
        repoFallbackPath: "/repo/data/bin/ffmpeg"
      })
    ).toThrow(/bash scripts\/provision-ffmpeg\.sh/);
  });
});
