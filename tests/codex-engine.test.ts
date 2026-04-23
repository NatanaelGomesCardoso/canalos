import { describe, expect, it } from "vitest";

import { buildBridgeTaskContract } from "../apps/server/src/lib/bridge.js";
import { buildCodexAppServerArgs, buildCodexAppServerGenerationArgs } from "../apps/server/src/lib/codex-app-server.js";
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

describe("codex app-server helpers", () => {
  it("uses loopback websocket transport and generated SDK/schema output directories", () => {
    expect(buildCodexAppServerArgs({ port: 4320 })).toEqual([
      "app-server",
      "--listen",
      "ws://127.0.0.1:4320"
    ]);
    expect(
      buildCodexAppServerGenerationArgs({
        experimental: true,
        kind: "ts",
        outDir: "logs/codex-app-server/generated/ts"
      })
    ).toEqual([
      "app-server",
      "generate-ts",
      "--out",
      "logs/codex-app-server/generated/ts",
      "--experimental"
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
