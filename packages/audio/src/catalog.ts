import { createHash } from "node:crypto";

export type AudioAssetKind = "music" | "sfx";

export interface BuildAudioLibraryEntryInput {
  attribution?: string | null;
  durationSeconds?: number | null;
  extension: string;
  kind?: AudioAssetKind;
  license: string;
  originalPath: string;
  originUrl?: string | null;
  sourceName: string;
  tags?: string[];
  title: string;
}

export interface AudioLibraryEntry {
  attribution: string | null;
  durationSeconds: number | null;
  extension: string;
  id: string;
  kind: AudioAssetKind;
  license: string;
  originalPath: string;
  originUrl: string | null;
  platformSafety: {
    instagram: boolean;
    tiktok: boolean;
    youtube: boolean;
  };
  slug: string;
  sourceName: string;
  tags: string[];
  title: string;
}

function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function normalizeTags(tags: string[], title: string, kind: AudioAssetKind): string[] {
  const base = [...tags, title, kind]
    .flatMap((entry) => entry.split(/[\s/,-]+/))
    .map((entry) => slugify(entry))
    .filter(Boolean);

  return [...new Set(base)];
}

function inferKind(tags: string[], title: string, explicitKind?: AudioAssetKind): AudioAssetKind {
  if (explicitKind) {
    return explicitKind;
  }

  const haystack = [...tags, title].join(" ").toLowerCase();
  if (
    haystack.includes("music") ||
    haystack.includes("track") ||
    haystack.includes("ambient") ||
    haystack.includes("bgm") ||
    haystack.includes("trilha")
  ) {
    return "music";
  }

  return "sfx";
}

function inferPlatformSafety(license: string) {
  const normalized = license.toLowerCase();
  const safe = ["public-domain", "cc0", "royalty-free-local", "owned"].includes(normalized);

  return {
    instagram: safe,
    tiktok: safe,
    youtube: safe
  };
}

export function buildAudioLibraryEntry(input: BuildAudioLibraryEntryInput): AudioLibraryEntry {
  const kind = inferKind(input.tags ?? [], input.title, input.kind);
  const slug = slugify(input.title);
  const tags = normalizeTags(input.tags ?? [], input.title, kind);
  const id = createHash("sha1")
    .update([slug, input.originalPath, input.sourceName].join("|"))
    .digest("hex")
    .slice(0, 16);

  return {
    attribution: input.attribution ?? null,
    durationSeconds: input.durationSeconds ?? null,
    extension: input.extension.toLowerCase(),
    id: `audio_${id}`,
    kind,
    license: input.license,
    originalPath: input.originalPath,
    originUrl: input.originUrl ?? null,
    platformSafety: inferPlatformSafety(input.license),
    slug,
    sourceName: input.sourceName,
    tags,
    title: input.title
  };
}
