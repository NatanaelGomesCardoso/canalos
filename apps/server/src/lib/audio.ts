import { copyFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { randomUUID } from "node:crypto";

import {
  type AudioLibraryEntry,
  generateNoiseAsset,
  generateToneAsset,
  importAudioDirectory,
  mixAudio,
  suggestSfx,
  suggestTracks
} from "@canalos/audio";
import { ensureDatabase } from "@canalos/shared/database";

import { paths, timestampSlug } from "./paths.js";

function persistAudioEntries(entries: Array<
  AudioLibraryEntry & {
    channels: number | null;
    sampleRateHz: number | null;
    storedPath: string;
  }
>) {
  const database = ensureDatabase(paths.databasePath);
  const insertAsset = database.prepare(
    `insert or replace into assets (id, kind, slug, title, stored_path, source_name, source_url)
     values (?, ?, ?, ?, ?, ?, ?)`
  );
  const insertAudio = database.prepare(
    `insert or replace into audio_assets (
      id,
      asset_id,
      kind,
      duration_seconds,
      extension,
      license,
      attribution,
      origin_path,
      tags_json,
      platform_safety_json,
      sample_rate_hz,
      channels
    ) values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  );

  for (const entry of entries) {
    const assetId = `asset_${entry.id}`;
    insertAsset.run(
      assetId,
      "audio",
      entry.slug,
      entry.title,
      entry.storedPath,
      entry.sourceName,
      entry.originUrl
    );
    insertAudio.run(
      entry.id,
      assetId,
      entry.kind,
      entry.durationSeconds,
      entry.extension,
      entry.license,
      entry.attribution,
      entry.originalPath,
      JSON.stringify(entry.tags),
      JSON.stringify({ risk: entry.platformRisk, safety: entry.platformSafety }),
      entry.sampleRateHz,
      entry.channels
    );
  }

  database.close();
}

export async function createAudioFixtures() {
  const musicPath = join(paths.audioInboxDir, "fixture-ambient-track.wav");
  const sfxPath = join(paths.audioInboxDir, "fixture-impact-sfx.wav");

  if (!existsSync(musicPath)) {
    await generateToneAsset(musicPath, { durationSeconds: 6, frequencyHz: 220, volume: 0.45 });
  }

  if (!existsSync(sfxPath)) {
    await generateNoiseAsset(sfxPath, { durationSeconds: 0.5, volume: 0.35 });
  }

  return { musicPath, sfxPath };
}

export async function importAudioInbox() {
  await createAudioFixtures();

  const entries = await importAudioDirectory(paths.audioInboxDir, paths.audioLibraryDir, {
    attribution: "CanalOS local fixture",
    license: "royalty-free-local",
    sourceName: "canalos-fixture-import",
    tags: ["local", "fixture"]
  });

  persistAudioEntries(entries);
  return entries;
}

export function readAudioLibraryEntries() {
  const database = ensureDatabase(paths.databasePath);
  const rows = database
    .prepare(
      `select
        aa.id,
        aa.kind,
        a.slug,
        a.title,
        a.source_name as sourceName,
        a.source_url as originUrl,
        aa.duration_seconds as durationSeconds,
        aa.extension,
        aa.license,
        aa.attribution,
        aa.origin_path as originalPath,
        aa.tags_json as tagsJson,
        aa.platform_safety_json as platformSafetyJson
      from audio_assets aa
      join assets a on a.id = aa.asset_id
      order by a.title`
    )
    .all() as Array<{
    attribution: string | null;
    durationSeconds: number | null;
    extension: string;
    id: string;
    kind: "music" | "sfx";
    license: string;
    originUrl: string | null;
    originalPath: string;
    platformSafetyJson: string;
    slug: string;
    sourceName: string;
    tagsJson: string;
    title: string;
  }>;
  database.close();

  return rows.map((row) => {
    const storedPlatform = JSON.parse(row.platformSafetyJson) as
      | AudioLibraryEntry["platformSafety"]
      | {
          risk?: AudioLibraryEntry["platformRisk"];
          safety?: AudioLibraryEntry["platformSafety"];
        };
    const platformSafety =
      "safety" in storedPlatform && storedPlatform.safety
        ? storedPlatform.safety
        : (storedPlatform as AudioLibraryEntry["platformSafety"]);
    const platformRisk: AudioLibraryEntry["platformRisk"] =
      "risk" in storedPlatform && storedPlatform.risk
        ? storedPlatform.risk
        : {
            instagram: platformSafety.instagram ? "safe" : "review",
            tiktok: platformSafety.tiktok ? "safe" : "review",
            youtube: platformSafety.youtube ? "safe" : "review"
          };

    return {
      attribution: row.attribution,
      durationSeconds: row.durationSeconds,
      extension: row.extension,
      id: row.id,
      kind: row.kind,
      license: row.license,
      originalPath: row.originalPath,
      originUrl: row.originUrl,
      platformRisk,
      platformSafety,
      slug: row.slug,
      sourceName: row.sourceName,
      tags: JSON.parse(row.tagsJson) as string[],
      title: row.title
    };
  });
}

export function suggestAudioCatalog(input: { event: string; mood: string }) {
  const entries = readAudioLibraryEntries();
  return {
    sfx: suggestSfx(entries, input.event),
    tracks: suggestTracks(entries, input.mood)
  };
}

export async function runAudioMixTest(input: {
  backgroundMusicPath?: string;
  sfxPath?: string;
  voicePath: string;
}) {
  const outputPath = resolve(paths.outputTestDir, `mix-test-${timestampSlug()}.wav`);

  await mixAudio({
    backgroundMusicPath: input.backgroundMusicPath ?? null,
    outputPath,
    sfxPath: input.sfxPath ?? null,
    voicePath: input.voicePath
  });

  return { outputPath };
}

export function writeAudioDocs(summary: {
  importCount: number;
  latestMixPath: string;
  suggestedTrackCount: number;
}) {
  const runtimeSummaryPath = resolve(paths.docsAudioDir, "RUNTIME-SUMMARY.md");

  writeFileSync(
    runtimeSummaryPath,
    [
      "# Audio Runtime Summary",
      "",
      `- Itens importados na ultima rotina: ${summary.importCount}.`,
      `- Ultimo mix de teste: \`${summary.latestMixPath}\`.`,
      `- Sugestoes de trilha retornadas: ${summary.suggestedTrackCount}.`,
      "- Documentos principais preservados em `AUDIO-BACKBONE.md`, `LICENCAS-E-ORIGENS.md` e `TAGGING-GUIDE.md`."
    ].join("\n")
  );
}
