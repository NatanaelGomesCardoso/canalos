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
    engine text not null,
    language text not null,
    scenario text not null,
    output_path text,
    duration_ms integer,
    status text not null,
    notes text,
    created_at text not null default current_timestamp
  )`,
  `create table if not exists caption_runs (
    id text primary key,
    source_audio_path text not null,
    output_path text,
    language text,
    status text not null,
    created_at text not null default current_timestamp
  )`,
  `create table if not exists render_jobs (
    id text primary key,
    composition_id text not null,
    payload_path text,
    output_path text,
    status text not null,
    created_at text not null default current_timestamp
  )`,
  `create table if not exists codex_jobs (
    id text primary key,
    prompt text not null,
    profile text,
    cwd text not null,
    log_path text not null,
    last_message_path text,
    status text not null,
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

export function ensureDatabase(databasePath: string): DatabaseSync {
  mkdirSync(dirname(databasePath), { recursive: true });

  const database = new DatabaseSync(databasePath);
  database.exec("pragma journal_mode = wal");
  database.exec("pragma foreign_keys = on");

  for (const statement of schemaStatements) {
    database.exec(statement);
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
