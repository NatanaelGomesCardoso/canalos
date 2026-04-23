import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

import { describe, expect, it } from "vitest";

import { ensureDatabase } from "../packages/shared/src/database.js";

describe("ensureDatabase", () => {
  it("creates the required CanalOS tables in SQLite", () => {
    const workspace = mkdtempSync(join(tmpdir(), "canalos-db-"));
    const databasePath = join(workspace, "test.sqlite");

    const database = ensureDatabase(databasePath);
    const rows = database
      .prepare(
        "select name from sqlite_master where type = 'table' and name not like 'sqlite_%' order by name"
      )
      .all() as Array<{ name: string }>;

    expect(existsSync(databasePath)).toBe(true);
    expect(rows.map((row) => row.name)).toEqual([
      "assets",
      "audio_assets",
      "authenticity_reports",
      "caption_runs",
      "channels",
      "codex_jobs",
      "ideas",
      "metrics_entries",
      "prompt_library_entries",
      "publish_preps",
      "qc_checks",
      "render_jobs",
      "scene_templates",
      "scripts",
      "storyboard_scenes",
      "storyboards",
      "tts_runs"
    ]);

    database.close();
    rmSync(workspace, { force: true, recursive: true });
  });
});
