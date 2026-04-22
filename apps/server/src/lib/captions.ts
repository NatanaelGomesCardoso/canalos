import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";

import { paths, timestampSlug } from "./paths.js";

export async function runCaptionTest(input: { audioPath: string; language?: string }) {
  const inputPath = resolve(paths.jobsDir, `${timestampSlug()}-caption.json`);
  writeFileSync(inputPath, JSON.stringify(input, null, 2));

  return await new Promise((resolvePromise, rejectPromise) => {
    const child = spawn(
      paths.venvPython,
      [resolve(paths.repoRoot, "packages/audio/py/caption_runner.py"), inputPath],
      { cwd: paths.repoRoot }
    );

    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });
    child.on("close", (code) => {
      if (code === 0) {
        resolvePromise(JSON.parse(stdout));
        return;
      }

      rejectPromise(new Error(stderr || `caption_runner.py failed with code ${code}`));
    });
  });
}
