import { ensureDatabase } from "./database.js";

export type JobStatus = "queued" | "running" | "completed" | "failed";

export interface TtsRunRecord {
  completedAt?: string | null;
  durationMs?: number | null;
  engine: string;
  errorSummary?: string | null;
  id: string;
  language: string;
  logPath?: string | null;
  notes?: string | null;
  outputPath?: string | null;
  payloadPath?: string | null;
  scenario: string;
  startedAt?: string | null;
  status: JobStatus;
  summary?: string | null;
  type: string;
}

export interface CaptionRunRecord {
  completedAt?: string | null;
  errorSummary?: string | null;
  id: string;
  language?: string | null;
  logPath?: string | null;
  outputPath?: string | null;
  payloadPath?: string | null;
  sourceAudioPath: string;
  startedAt?: string | null;
  status: JobStatus;
  summary?: string | null;
  type: string;
}

export interface RenderJobRecord {
  completedAt?: string | null;
  compositionId: string;
  errorSummary?: string | null;
  id: string;
  logPath?: string | null;
  outputPath?: string | null;
  payloadPath?: string | null;
  startedAt?: string | null;
  status: JobStatus;
  summary?: string | null;
  type: string;
}

export interface CodexJobRecord {
  completedAt?: string | null;
  cwd: string;
  errorSummary?: string | null;
  id: string;
  lastMessagePath?: string | null;
  logPath: string;
  outputPath?: string | null;
  payloadPath?: string | null;
  profile?: string | null;
  prompt: string;
  startedAt?: string | null;
  status: JobStatus;
  stderrPath?: string | null;
  summary?: string | null;
  type: string;
}

function clampLimit(limit: number): number {
  if (!Number.isFinite(limit)) {
    return 50;
  }

  return Math.max(1, Math.min(Math.trunc(limit), 200));
}

function normalizeErrorSummary(value: string | null | undefined): string | null {
  if (!value) {
    return null;
  }

  return value.replace(/\s+/g, " ").trim().slice(0, 500);
}

export function recordTtsRun(databasePath: string, input: TtsRunRecord): void {
  const database = ensureDatabase(databasePath);
  database
    .prepare(
      `insert or replace into tts_runs (
        id, type, engine, language, scenario, payload_path, output_path, log_path,
        error_summary, duration_ms, status, started_at, completed_at, summary, notes
      ) values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      input.id,
      input.type,
      input.engine,
      input.language,
      input.scenario,
      input.payloadPath ?? null,
      input.outputPath ?? null,
      input.logPath ?? null,
      normalizeErrorSummary(input.errorSummary),
      input.durationMs ?? null,
      input.status,
      input.startedAt ?? null,
      input.completedAt ?? null,
      input.summary ?? null,
      input.notes ?? null
    );
  database.close();
}

export function recordCaptionRun(databasePath: string, input: CaptionRunRecord): void {
  const database = ensureDatabase(databasePath);
  database
    .prepare(
      `insert or replace into caption_runs (
        id, type, payload_path, source_audio_path, output_path, log_path,
        error_summary, language, status, started_at, completed_at, summary
      ) values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      input.id,
      input.type,
      input.payloadPath ?? null,
      input.sourceAudioPath,
      input.outputPath ?? null,
      input.logPath ?? null,
      normalizeErrorSummary(input.errorSummary),
      input.language ?? null,
      input.status,
      input.startedAt ?? null,
      input.completedAt ?? null,
      input.summary ?? null
    );
  database.close();
}

export function recordRenderJob(databasePath: string, input: RenderJobRecord): void {
  const database = ensureDatabase(databasePath);
  database
    .prepare(
      `insert or replace into render_jobs (
        id, type, composition_id, payload_path, output_path, log_path,
        error_summary, status, started_at, completed_at, summary
      ) values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      input.id,
      input.type,
      input.compositionId,
      input.payloadPath ?? null,
      input.outputPath ?? null,
      input.logPath ?? null,
      normalizeErrorSummary(input.errorSummary),
      input.status,
      input.startedAt ?? null,
      input.completedAt ?? null,
      input.summary ?? null
    );
  database.close();
}

export function recordCodexJob(databasePath: string, input: CodexJobRecord): void {
  const database = ensureDatabase(databasePath);
  database
    .prepare(
      `insert or replace into codex_jobs (
        id, type, prompt, profile, cwd, payload_path, output_path, log_path,
        stderr_path, error_summary, last_message_path, status, started_at, completed_at, summary
      ) values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      input.id,
      input.type,
      input.prompt,
      input.profile ?? null,
      input.cwd,
      input.payloadPath ?? null,
      input.outputPath ?? null,
      input.logPath,
      input.stderrPath ?? null,
      normalizeErrorSummary(input.errorSummary),
      input.lastMessagePath ?? null,
      input.status,
      input.startedAt ?? null,
      input.completedAt ?? null,
      input.summary ?? null
    );
  database.close();
}

export function listTtsRuns(databasePath: string, limit = 50) {
  const database = ensureDatabase(databasePath);
  const rows = database
    .prepare(
      `select
        id, type, engine, language, scenario,
        payload_path as payloadPath,
        output_path as outputPath,
        log_path as logPath,
        error_summary as errorSummary,
        duration_ms as durationMs,
        status,
        started_at as startedAt,
        completed_at as completedAt,
        summary,
        notes,
        created_at as createdAt
      from tts_runs
      order by created_at desc, id desc
      limit ?`
    )
    .all(clampLimit(limit));
  database.close();
  return rows as unknown as Array<TtsRunRecord & { createdAt: string }>;
}

export function listCaptionRuns(databasePath: string, limit = 50) {
  const database = ensureDatabase(databasePath);
  const rows = database
    .prepare(
      `select
        id, type,
        payload_path as payloadPath,
        source_audio_path as sourceAudioPath,
        output_path as outputPath,
        log_path as logPath,
        error_summary as errorSummary,
        language,
        status,
        started_at as startedAt,
        completed_at as completedAt,
        summary,
        created_at as createdAt
      from caption_runs
      order by created_at desc, id desc
      limit ?`
    )
    .all(clampLimit(limit));
  database.close();
  return rows as unknown as Array<CaptionRunRecord & { createdAt: string }>;
}

export function listRenderJobs(databasePath: string, limit = 50) {
  const database = ensureDatabase(databasePath);
  const rows = database
    .prepare(
      `select
        id, type,
        composition_id as compositionId,
        payload_path as payloadPath,
        output_path as outputPath,
        log_path as logPath,
        error_summary as errorSummary,
        status,
        started_at as startedAt,
        completed_at as completedAt,
        summary,
        created_at as createdAt
      from render_jobs
      order by created_at desc, id desc
      limit ?`
    )
    .all(clampLimit(limit));
  database.close();
  return rows as unknown as Array<RenderJobRecord & { createdAt: string }>;
}

export function listCodexJobs(databasePath: string, limit = 50) {
  const database = ensureDatabase(databasePath);
  const rows = database
    .prepare(
      `select
        id, type, prompt, profile, cwd,
        payload_path as payloadPath,
        output_path as outputPath,
        log_path as logPath,
        stderr_path as stderrPath,
        error_summary as errorSummary,
        last_message_path as lastMessagePath,
        status,
        started_at as startedAt,
        completed_at as completedAt,
        summary,
        created_at as createdAt
      from codex_jobs
      order by created_at desc, id desc
      limit ?`
    )
    .all(clampLimit(limit));
  database.close();
  return rows as unknown as Array<CodexJobRecord & { createdAt: string }>;
}
