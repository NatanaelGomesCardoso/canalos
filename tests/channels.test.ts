import { describe, expect, it } from "vitest";

import { getSeedChannels } from "../packages/shared/src/channels.js";

describe("getSeedChannels", () => {
  it("returns the four requested short-video channels", () => {
    const channels = getSeedChannels();

    expect(channels).toHaveLength(4);
    expect(channels.map((channel) => channel.slug)).toEqual([
      "historia-bizarra-60s",
      "strange-history-minute",
      "e-se-isso-acontecesse",
      "what-if-today"
    ]);
  });
});
