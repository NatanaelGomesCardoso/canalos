import { copyFileSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { basename, extname, join } from "node:path";

import { parseFile } from "music-metadata";

import { type AudioLibraryEntry, buildAudioLibraryEntry } from "./catalog.js";

const supportedExtensions = new Set([".aac", ".flac", ".m4a", ".mp3", ".ogg", ".wav"]);

export interface ImportAudioOptions {
  attribution?: string | null;
  license: string;
  kind?: "music" | "sfx";
  sourceName: string;
  tags?: string[];
}

export interface ImportedAudioEntry extends AudioLibraryEntry {
  channels: number | null;
  sampleRateHz: number | null;
  storedPath: string;
}

export async function importAudioFile(
  inputPath: string,
  libraryDir: string,
  options: ImportAudioOptions
): Promise<ImportedAudioEntry> {
  const metadata = await parseFile(inputPath);
  const extension = extname(inputPath).toLowerCase();

  if (!supportedExtensions.has(extension)) {
    throw new Error(`Unsupported audio extension: ${extension}`);
  }

  const entry = buildAudioLibraryEntry({
    attribution: options.attribution,
    durationSeconds: metadata.format.duration ?? null,
    extension,
    kind: options.kind,
    license: options.license,
    originalPath: inputPath,
    sourceName: options.sourceName,
    tags: options.tags,
    title: metadata.common.title ?? basename(inputPath, extension)
  });

  mkdirSync(libraryDir, { recursive: true });

  const storedPath = join(libraryDir, `${entry.slug}${extension}`);
  copyFileSync(inputPath, storedPath);

  return {
    ...entry,
    channels: metadata.format.numberOfChannels ?? null,
    sampleRateHz: metadata.format.sampleRate ?? null,
    storedPath
  };
}

export async function importAudioDirectory(
  sourceDir: string,
  libraryDir: string,
  options: ImportAudioOptions
): Promise<ImportedAudioEntry[]> {
  const files = readdirSync(sourceDir)
    .map((name) => join(sourceDir, name))
    .filter((path) => statSync(path).isFile())
    .filter((path) => supportedExtensions.has(extname(path).toLowerCase()))
    .sort();

  const entries: ImportedAudioEntry[] = [];
  for (const file of files) {
    entries.push(await importAudioFile(file, libraryDir, options));
  }

  return entries;
}
