import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

import { recordCodexJob } from "@canalos/shared/jobs";

import { paths, timestampSlug } from "./paths.js";

export interface BuildCodexAppServerArgsInput {
  port: number;
}

export interface BuildCodexAppServerGenerationArgsInput {
  experimental?: boolean;
  kind: "json-schema" | "ts";
  outDir: string;
}

export function buildCodexAppServerArgs(input: BuildCodexAppServerArgsInput): string[] {
  return ["app-server", "--listen", `ws://127.0.0.1:${input.port}`];
}

export function buildCodexAppServerGenerationArgs(
  input: BuildCodexAppServerGenerationArgsInput
): string[] {
  const args = [
    "app-server",
    input.kind === "ts" ? "generate-ts" : "generate-json-schema",
    "--out",
    input.outDir
  ];

  if (input.experimental) {
    args.push("--experimental");
  }

  return args;
}

async function waitForHttpOk(url: string, timeoutMs: number): Promise<boolean> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url);
      if (response.ok) {
        return true;
      }
    } catch {
      // Server may still be starting.
    }
    await new Promise((resolvePromise) => setTimeout(resolvePromise, 250));
  }

  return false;
}

export async function checkCodexAppServer(input?: { port?: number; timeoutMs?: number }) {
  const port = input?.port ?? 4320;
  const timeoutMs = input?.timeoutMs ?? 8000;
  const jobId = `codex_app_server_check_${timestampSlug()}`;
  const logPath = resolve(paths.logDir, "codex-app-server", `${jobId}.log`);
  const startedAt = new Date().toISOString();
  const args = buildCodexAppServerArgs({ port });
  mkdirSync(resolve(paths.logDir, "codex-app-server"), { recursive: true });

  recordCodexJob(paths.databasePath, {
    cwd: paths.repoRoot,
    id: jobId,
    logPath,
    prompt: "codex app-server loopback health check",
    startedAt,
    status: "running",
    summary: "Checagem local do Codex App Server em execucao",
    type: "codex-app-server-check"
  });

  const child = spawn("codex", args, {
    cwd: paths.repoRoot,
    stdio: ["ignore", "pipe", "pipe"]
  });
  let output = "";
  child.stdout.on("data", (chunk) => {
    output += chunk.toString();
  });
  child.stderr.on("data", (chunk) => {
    output += chunk.toString();
  });

  try {
    const ready = await waitForHttpOk(`http://127.0.0.1:${port}/readyz`, timeoutMs);
    const healthy = ready
      ? await waitForHttpOk(`http://127.0.0.1:${port}/healthz`, 1000)
      : false;
    const status = ready && healthy ? "completed" : "failed";
    const summary = ready && healthy ? "App Server respondeu /readyz e /healthz" : "App Server nao ficou pronto no prazo";
    writeFileSync(logPath, output);
    recordCodexJob(paths.databasePath, {
      completedAt: new Date().toISOString(),
      cwd: paths.repoRoot,
      errorSummary: status === "failed" ? summary : null,
      id: jobId,
      logPath,
      prompt: "codex app-server loopback health check",
      startedAt,
      status,
      summary,
      type: "codex-app-server-check"
    });

    return {
      id: jobId,
      healthy,
      listenUrl: `ws://127.0.0.1:${port}`,
      logPath,
      ready,
      status
    };
  } finally {
    child.kill("SIGTERM");
    setTimeout(() => {
      if (!child.killed) {
        child.kill("SIGKILL");
      }
    }, 1000);
  }
}

function runGeneration(args: string[], cwd: string): Promise<void> {
  return new Promise((resolvePromise, rejectPromise) => {
    const child = spawn("codex", args, {
      cwd,
      stdio: ["ignore", "pipe", "pipe"]
    });
    let stderr = "";
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });
    child.on("close", (code) => {
      if (code === 0) {
        resolvePromise();
        return;
      }

      rejectPromise(new Error(stderr || `codex ${args.join(" ")} failed with code ${code}`));
    });
  });
}

export async function generateCodexAppServerSdk(input?: { experimental?: boolean }) {
  const jobId = `codex_app_server_sdk_${timestampSlug()}`;
  const baseDir = resolve(paths.logDir, "codex-app-server", "generated", jobId);
  const tsDir = resolve(baseDir, "ts");
  const schemaDir = resolve(baseDir, "schema");
  const logPath = resolve(paths.logDir, "codex-app-server", `${jobId}.log`);
  const requestPath = resolve(paths.logDir, "codex-app-server", `${jobId}.request.json`);
  const startedAt = new Date().toISOString();
  const experimental = input?.experimental ?? true;
  mkdirSync(tsDir, { recursive: true });
  mkdirSync(schemaDir, { recursive: true });
  writeFileSync(requestPath, JSON.stringify({ experimental, tsDir, schemaDir }, null, 2));

  recordCodexJob(paths.databasePath, {
    cwd: paths.repoRoot,
    id: jobId,
    logPath,
    payloadPath: requestPath,
    prompt: "codex app-server generate-ts + generate-json-schema",
    startedAt,
    status: "running",
    summary: "Geracao local de bindings/schema do App Server em execucao",
    type: "codex-app-server-sdk"
  });

  try {
    const tsArgs = buildCodexAppServerGenerationArgs({
      experimental,
      kind: "ts",
      outDir: tsDir
    });
    const schemaArgs = buildCodexAppServerGenerationArgs({
      experimental,
      kind: "json-schema",
      outDir: schemaDir
    });
    await runGeneration(tsArgs, paths.repoRoot);
    await runGeneration(schemaArgs, paths.repoRoot);

    const generatedTsFiles = existsSync(tsDir) ? readdirSync(tsDir).length : 0;
    const generatedSchemaFiles = existsSync(schemaDir) ? readdirSync(schemaDir).length : 0;
    const summary = `Gerados ${generatedTsFiles} arquivos TS e ${generatedSchemaFiles} schemas JSON`;
    writeFileSync(logPath, `${tsArgs.join(" ")}\n${schemaArgs.join(" ")}\n${summary}\n`);
    recordCodexJob(paths.databasePath, {
      completedAt: new Date().toISOString(),
      cwd: paths.repoRoot,
      id: jobId,
      logPath,
      outputPath: baseDir,
      payloadPath: requestPath,
      prompt: "codex app-server generate-ts + generate-json-schema",
      startedAt,
      status: "completed",
      summary,
      type: "codex-app-server-sdk"
    });

    return {
      id: jobId,
      baseDir,
      generatedSchemaFiles,
      generatedTsFiles,
      logPath,
      schemaDir,
      status: "completed",
      tsDir
    };
  } catch (error) {
    rmSync(baseDir, { force: true, recursive: true });
    const errorSummary = error instanceof Error ? error.message : String(error);
    writeFileSync(logPath, errorSummary);
    recordCodexJob(paths.databasePath, {
      completedAt: new Date().toISOString(),
      cwd: paths.repoRoot,
      errorSummary,
      id: jobId,
      logPath,
      payloadPath: requestPath,
      prompt: "codex app-server generate-ts + generate-json-schema",
      startedAt,
      status: "failed",
      summary: "Falha ao gerar bindings/schema do App Server",
      type: "codex-app-server-sdk"
    });
    throw error;
  }
}
