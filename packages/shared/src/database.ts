import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";

import { getSeedChannels, getSeedIdeas } from "./channels.js";

const schemaStatements = [
  `create table if not exists channels (
    id text primary key,
    slug text not null unique,
    language text not null,
    title text not null,
    niche text not null,
    voice_style text not null,
    created_at text not null default current_timestamp
  )`,
  `create table if not exists ideas (
    id text primary key,
    channel_id text not null,
    hook text not null,
    angle text not null,
    status text not null,
    created_at text not null default current_timestamp
  )`,
  `create table if not exists scripts (
    id text primary key,
    idea_id text,
    channel_id text,
    language text not null,
    title text not null,
    body text not null,
    status text not null,
    created_at text not null default current_timestamp
  )`,
  `create table if not exists assets (
    id text primary key,
    kind text not null,
    slug text not null unique,
    title text not null,
    stored_path text not null,
    source_name text not null,
    source_url text,
    created_at text not null default current_timestamp
  )`,
  `create table if not exists audio_assets (
    id text primary key,
    asset_id text not null,
    kind text not null,
    duration_seconds real,
    extension text not null,
    license text not null,
    attribution text,
    origin_path text not null,
    tags_json text not null,
    platform_safety_json text not null,
    sample_rate_hz integer,
    channels integer,
    created_at text not null default current_timestamp
  )`,
  `create table if not exists tts_runs (
    id text primary key,
    type text,
    engine text not null,
    language text not null,
    scenario text not null,
    payload_path text,
    output_path text,
    log_path text,
    error_summary text,
    duration_ms integer,
    status text not null,
    started_at text,
    completed_at text,
    summary text,
    notes text,
    created_at text not null default current_timestamp
  )`,
  `create table if not exists caption_runs (
    id text primary key,
    type text,
    payload_path text,
    source_audio_path text not null,
    output_path text,
    log_path text,
    error_summary text,
    language text,
    status text not null,
    started_at text,
    completed_at text,
    summary text,
    created_at text not null default current_timestamp
  )`,
  `create table if not exists render_jobs (
    id text primary key,
    type text,
    composition_id text not null,
    payload_path text,
    output_path text,
    log_path text,
    error_summary text,
    status text not null,
    started_at text,
    completed_at text,
    summary text,
    created_at text not null default current_timestamp
  )`,
  `create table if not exists codex_jobs (
    id text primary key,
    type text,
    prompt text not null,
    profile text,
    cwd text not null,
    payload_path text,
    output_path text,
    log_path text not null,
    stderr_path text,
    error_summary text,
    last_message_path text,
    status text not null,
    started_at text,
    completed_at text,
    summary text,
    created_at text not null default current_timestamp
  )`,
  `create table if not exists storyboards (
    id text primary key,
    project_id text,
    workspace_id text,
    channel_id text,
    channel_profile_id text,
    source_script_id text,
    title text not null,
    slug text not null unique,
    language text not null,
    target_platform text not null,
    target_duration_ms integer not null,
    template_key text not null,
    visual_style_key text not null,
    channel_dna_snapshot_json text,
    authenticity_snapshot_json text,
    status text not null,
    created_at text not null default current_timestamp,
    updated_at text not null default current_timestamp
  )`,
  `create table if not exists storyboard_scenes (
    id text primary key,
    storyboard_id text not null,
    order_index integer not null,
    beat_label text not null,
    scene_title text not null,
    objective text not null,
    duration_ms integer not null,
    narration_text text not null,
    on_screen_text text not null,
    visual_description text not null,
    camera_direction text not null,
    motion_direction text not null,
    transition_in text not null,
    transition_out text not null,
    sfx_tags_json text not null,
    music_tags_json text not null,
    asset_candidates_json text not null,
    template_type text not null,
    contrast_score real not null,
    asset_risk_score real not null,
    production_effort_score real not null,
    render_notes text not null,
    created_at text not null default current_timestamp,
    updated_at text not null default current_timestamp
  )`,
  `create table if not exists scene_templates (
    id text primary key,
    key text not null unique,
    name text not null,
    description text not null,
    category text not null,
    defaults_json text not null,
    created_at text not null default current_timestamp,
    updated_at text not null default current_timestamp
  )`,
  `create table if not exists prompt_library_entries (
    id text primary key,
    key text not null unique,
    title text not null,
    category text not null,
    provider_hint text not null,
    language text not null,
    tags_json text not null,
    variables_schema_json text not null,
    prompt_template text not null,
    output_format_hint text not null,
    created_at text not null default current_timestamp,
    updated_at text not null default current_timestamp
  )`,
  `create table if not exists authenticity_reports (
    id text primary key,
    storyboard_id text not null,
    risk_score real not null,
    risk_level text not null,
    issues_json text not null,
    suggestions_json text not null,
    publish_block integer not null default 0,
    created_at text not null default current_timestamp
  )`,
  `create table if not exists qc_checks (
    id text primary key,
    target_kind text not null,
    target_id text not null,
    status text not null,
    notes text,
    created_at text not null default current_timestamp
  )`,
  `create table if not exists publish_preps (
    id text primary key,
    channel_id text not null,
    target_platform text not null,
    title text not null,
    description text,
    status text not null,
    created_at text not null default current_timestamp
  )`,
  `create table if not exists metrics_entries (
    id text primary key,
    metric_name text not null,
    metric_value text not null,
    source text not null,
    recorded_at text not null,
    created_at text not null default current_timestamp
  )`
];

const migrations = [
  ["tts_runs", "type text"],
  ["tts_runs", "payload_path text"],
  ["tts_runs", "log_path text"],
  ["tts_runs", "error_summary text"],
  ["tts_runs", "started_at text"],
  ["tts_runs", "completed_at text"],
  ["tts_runs", "summary text"],
  ["caption_runs", "type text"],
  ["caption_runs", "payload_path text"],
  ["caption_runs", "log_path text"],
  ["caption_runs", "error_summary text"],
  ["caption_runs", "started_at text"],
  ["caption_runs", "completed_at text"],
  ["caption_runs", "summary text"],
  ["render_jobs", "type text"],
  ["render_jobs", "log_path text"],
  ["render_jobs", "error_summary text"],
  ["render_jobs", "started_at text"],
  ["render_jobs", "completed_at text"],
  ["render_jobs", "summary text"],
  ["codex_jobs", "type text"],
  ["codex_jobs", "payload_path text"],
  ["codex_jobs", "output_path text"],
  ["codex_jobs", "stderr_path text"],
  ["codex_jobs", "error_summary text"],
  ["codex_jobs", "started_at text"],
  ["codex_jobs", "completed_at text"],
  ["codex_jobs", "summary text"]
] as const;

function ensureColumn(database: DatabaseSync, table: string, columnDefinition: string): void {
  const columnName = columnDefinition.split(/\s+/)[0];
  const existingColumns = database
    .prepare(`pragma table_info(${table})`)
    .all() as Array<{ name: string }>;

  if (existingColumns.some((column) => column.name === columnName)) {
    return;
  }

  database.exec(`alter table ${table} add column ${columnDefinition}`);
}

export function ensureDatabase(databasePath: string): DatabaseSync {
  mkdirSync(dirname(databasePath), { recursive: true });

  const database = new DatabaseSync(databasePath);
  database.exec("pragma journal_mode = wal");
  database.exec("pragma foreign_keys = on");

  for (const statement of schemaStatements) {
    database.exec(statement);
  }

  for (const [table, columnDefinition] of migrations) {
    ensureColumn(database, table, columnDefinition);
  }

  const insertChannel = database.prepare(
    `insert or ignore into channels (id, slug, language, title, niche, voice_style)
     values (?, ?, ?, ?, ?, ?)`
  );
  const insertIdea = database.prepare(
    `insert or ignore into ideas (id, channel_id, hook, angle, status)
     values (?, ?, ?, ?, ?)`
  );

  for (const channel of getSeedChannels()) {
    insertChannel.run(
      channel.id,
      channel.slug,
      channel.language,
      channel.title,
      channel.niche,
      channel.voiceStyle
    );
  }

  for (const idea of getSeedIdeas()) {
    insertIdea.run(idea.id, idea.channelId, idea.hook, idea.angle, idea.status);
  }

  return database;
}
