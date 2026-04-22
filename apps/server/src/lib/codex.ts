import { spawn } from "node:child_process";
import { createWriteStream, readFileSync } from "node:fs";
import { resolve } from "node:path";

import { paths, timestampSlug } from "./paths.js";

export interface BuildCodexExecArgsInput {
  cwd: string;
  outputLastMessage?: string;
  profile?: string;
  prompt: string;
}

export function buildCodexExecArgs(input: BuildCodexExecArgsInput): string[] {
  const args = ["exec"];

  if (input.profile) {
    args.push("--profile", input.profile);
  }

  args.push("--json", "--skip-git-repo-check", "--cd", input.cwd);

  if (input.outputLastMessage) {
    args.push("--output-last-message", input.outputLastMessage);
  }

  args.push(input.prompt);
  return args;
}

export async function pingCodex(): Promise<{ version: string }> {
  return await new Promise((resolvePromise, rejectPromise) => {
    const child = spawn("codex", ["--version"], { cwd: paths.repoRoot });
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
        resolvePromise({ version: stdout.trim() });
        return;
      }

      rejectPromise(new Error(stderr || `codex --version exited with code ${code}`));
    });
  });
}

export async function runCodexJob(input: { cwd: string; profile?: string; prompt: string }) {
  const jobId = `codex_${timestampSlug()}`;
  const logPath = resolve(paths.logDir, "codex", `${jobId}.jsonl`);
  const stderrPath = resolve(paths.logDir, "codex", `${jobId}.stderr.log`);
  const lastMessagePath = resolve(paths.logDir, "codex", `${jobId}.last.txt`);
  const args = buildCodexExecArgs({
    cwd: input.cwd,
    outputLastMessage: lastMessagePath,
    profile: input.profile,
    prompt: input.prompt
  });

  return await new Promise((resolvePromise, rejectPromise) => {
    const child = spawn("codex", args, { cwd: paths.repoRoot, stdio: ["ignore", "pipe", "pipe"] });
    const logStream = createWriteStream(logPath);
    const stderrStream = createWriteStream(stderrPath);

    child.stdout.pipe(logStream);
    child.stderr.pipe(stderrStream);

    child.on("close", (code) => {
      logStream.end();
      stderrStream.end();

      if (code === 0) {
        let summary = "";
        try {
          summary = readFileSync(lastMessagePath, "utf8").trim();
        } catch {
          summary = "";
        }

        resolvePromise({
          id: jobId,
          lastMessagePath,
          logPath,
          status: "completed",
          stderrPath,
          summary
        });
        return;
      }

      rejectPromise(
        new Error(`codex exec failed with code ${code}. See ${stderrPath} and ${logPath}.`)
      );
    });
  });
}
