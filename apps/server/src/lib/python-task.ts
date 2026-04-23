import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";

import { paths, timestampSlug } from "./paths.js";

export interface PreparedPythonTask {
  id: string;
  logPath: string;
  payloadPath: string;
  scriptPath: string;
}

export function preparePythonTask(
  scriptName: string,
  payload: unknown,
  jobId = `${timestampSlug()}-${scriptName}`
): PreparedPythonTask {
  const payloadPath = resolve(paths.jobsDir, `${jobId}.json`);
  const logPath = resolve(paths.jobsDir, `${jobId}.stderr.log`);
  const scriptPath = resolve(paths.repoRoot, "packages/audio/py", scriptName);

  writeFileSync(payloadPath, JSON.stringify(payload, null, 2));

  return {
    id: jobId,
    logPath,
    payloadPath,
    scriptPath
  };
}

export function runPreparedPythonTask(task: PreparedPythonTask): Promise<unknown> {
  return new Promise((resolvePromise, rejectPromise) => {
    const child = spawn(paths.venvPython, [task.scriptPath, task.payloadPath], {
      cwd: paths.repoRoot
    });

    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });
    child.on("close", (code) => {
      writeFileSync(task.logPath, stderr);

      if (code === 0) {
        resolvePromise(stdout ? JSON.parse(stdout) : {});
        return;
      }

      rejectPromise(new Error(stderr || `${task.scriptPath} failed with code ${code}`));
    });
  });
}
