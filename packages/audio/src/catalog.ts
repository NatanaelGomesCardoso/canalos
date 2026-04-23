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
  platformRisk: {
    instagram: "review" | "safe";
    tiktok: "review" | "safe";
    youtube: "review" | "safe";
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

function normalizeLicense(license: string): string {
  const normalized = slugify(license);
  const aliases: Record<string, string> = {
    cc0: "cc0",
    "cc0-10": "cc0",
    owned: "owned",
    "public-domain": "public-domain",
    "royalty-free": "royalty-free-local",
    "royalty-free-local": "royalty-free-local"
  };

  return aliases[normalized] ?? "restricted-review";
}

function normalizeTags(
  tags: string[],
  title: string,
  kind: AudioAssetKind,
  license: string,
  sourceName: string
): string[] {
  const base = [...tags, title, kind]
    .flatMap((entry) => entry.split(/[\s/,-]+/))
    .map((entry) => slugify(entry))
    .filter(Boolean);
  base.push(license, sourceName);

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
  const safe = ["public-domain", "cc0", "royalty-free-local", "owned"].includes(license);

  return {
    instagram: safe,
    tiktok: safe,
    youtube: safe
  };
}

function inferPlatformRisk(license: string): AudioLibraryEntry["platformRisk"] {
  const safe = inferPlatformSafety(license);

  return {
    instagram: safe.instagram ? "safe" : "review",
    tiktok: safe.tiktok ? "safe" : "review",
    youtube: safe.youtube ? "safe" : "review"
  };
}

export function buildAudioLibraryEntry(input: BuildAudioLibraryEntryInput): AudioLibraryEntry {
  const kind = inferKind(input.tags ?? [], input.title, input.kind);
  const slug = slugify(input.title);
  const license = normalizeLicense(input.license);
  const sourceName = slugify(input.sourceName) || "unknown-source";
  const tags = normalizeTags(input.tags ?? [], input.title, kind, license, sourceName);
  const id = createHash("sha1")
    .update([slug, input.originalPath, sourceName].join("|"))
    .digest("hex")
    .slice(0, 16);

  return {
    attribution: input.attribution ?? null,
    durationSeconds: input.durationSeconds ?? null,
    extension: input.extension.toLowerCase(),
    id: `audio_${id}`,
    kind,
    license,
    originalPath: input.originalPath,
    originUrl: input.originUrl ?? null,
    platformRisk: inferPlatformRisk(license),
    platformSafety: inferPlatformSafety(license),
    slug,
    sourceName,
    tags,
    title: input.title
  };
}
