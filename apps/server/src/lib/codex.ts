import { spawn } from "node:child_process";
import { createWriteStream, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

import { recordCodexJob } from "@canalos/shared/jobs";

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
  const payloadPath = resolve(paths.logDir, "codex", `${jobId}.request.json`);
  const startedAt = new Date().toISOString();
  const args = buildCodexExecArgs({
    cwd: input.cwd,
    outputLastMessage: lastMessagePath,
    profile: input.profile,
    prompt: input.prompt
  });
  writeFileSync(
    payloadPath,
    JSON.stringify(
      {
        args,
        cwd: input.cwd,
        profile: input.profile ?? null,
        prompt: input.prompt
      },
      null,
      2
    )
  );
  recordCodexJob(paths.databasePath, {
    cwd: input.cwd,
    id: jobId,
    lastMessagePath,
    logPath,
    outputPath: lastMessagePath,
    payloadPath,
    profile: input.profile,
    prompt: input.prompt,
    startedAt,
    status: "running",
    stderrPath,
    summary: "codex exec --json em execucao",
    type: "codex-exec"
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
        recordCodexJob(paths.databasePath, {
          completedAt: new Date().toISOString(),
          cwd: input.cwd,
          id: jobId,
          lastMessagePath,
          logPath,
          outputPath: lastMessagePath,
          payloadPath,
          profile: input.profile,
          prompt: input.prompt,
          startedAt,
          status: "completed",
          stderrPath,
          summary,
          type: "codex-exec"
        });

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

      const error = `codex exec failed with code ${code}. See ${stderrPath} and ${logPath}.`;
      recordCodexJob(paths.databasePath, {
        completedAt: new Date().toISOString(),
        cwd: input.cwd,
        errorSummary: error,
        id: jobId,
        lastMessagePath,
        logPath,
        outputPath: lastMessagePath,
        payloadPath,
        profile: input.profile,
        prompt: input.prompt,
        startedAt,
        status: "failed",
        stderrPath,
        summary: "Falha no codex exec --json",
        type: "codex-exec"
      });

      rejectPromise(new Error(error));
    });
  });
}
