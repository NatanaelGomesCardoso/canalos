import { describe, expect, it } from "vitest";

import { buildBridgeTaskContract } from "../apps/server/src/lib/bridge.js";
import { buildCodexExecArgs } from "../apps/server/src/lib/codex.js";

describe("buildCodexExecArgs", () => {
  it("forces JSONL output and predictable local execution flags", () => {
    const args = buildCodexExecArgs({
      cwd: "/home/natan/code/canalos",
      outputLastMessage: "logs/final.txt",
      prompt: "ping"
    });

    expect(args).toEqual([
      "exec",
      "--json",
      "--skip-git-repo-check",
      "--cd",
      "/home/natan/code/canalos",
      "--output-last-message",
      "logs/final.txt",
      "ping"
    ]);
  });
});

describe("buildBridgeTaskContract", () => {
  it("exposes a stable task bridge contract for non-technical operation", () => {
    const contract = buildBridgeTaskContract();

    expect(contract.steps).toContain("objective");
    expect(contract.steps).toContain("constraints");
    expect(contract.steps).toContain("expected_output");
    expect(contract.resultKinds).toContain("summary");
  });
});
