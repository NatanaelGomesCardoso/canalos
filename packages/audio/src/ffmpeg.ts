import { spawn, spawnSync } from "node:child_process";
import { accessSync, constants, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

import ffmpegPath from "ffmpeg-static";
import ffprobeStatic from "ffprobe-static";

const bundledFfmpegPath = (ffmpegPath as string | null) ?? "";
const repoFallbackFfmpegPath = fileURLToPath(new URL("../../../data/bin/ffmpeg", import.meta.url));

export interface ResolveFfmpegBinaryInput {
  bundledPath: string;
  envPath?: string;
  hostPath?: string;
  isExecutable?: (candidate: string) => boolean;
  repoFallbackPath: string;
}

function isExecutablePath(candidate: string): boolean {
  try {
    accessSync(candidate, constants.X_OK);
    return true;
  } catch {
    return false;
  }
}

function findHostFfmpeg(): string {
  const result = spawnSync("bash", ["-lc", "command -v ffmpeg"], { encoding: "utf8" });
  if (result.status !== 0) {
    return "";
  }

  return result.stdout.trim();
}

export function resolveFfmpegBinary(input: ResolveFfmpegBinaryInput): string {
  const isExecutable = input.isExecutable ?? isExecutablePath;
  const candidates = [
    ["CANALOS_FFMPEG_PATH", input.envPath ?? ""],
    ["ffmpeg-static", input.bundledPath],
    ["repo fallback", input.repoFallbackPath],
    ["host ffmpeg", input.hostPath ?? ""]
  ] as const;

  for (const [, candidate] of candidates) {
    if (candidate && isExecutable(candidate)) {
      return candidate;
    }
  }

  const checked = candidates.map(([label, candidate]) => `${label}: ${candidate || "<none>"}`).join("; ");
  throw new Error(
    `FFmpeg binary not found. Checked ${checked}. Run bash scripts/provision-ffmpeg.sh to materialize the local fallback.`
  );
}

export const ffmpegBinary = resolveFfmpegBinary({
  bundledPath: bundledFfmpegPath,
  envPath: process.env.CANALOS_FFMPEG_PATH,
  hostPath: findHostFfmpeg(),
  repoFallbackPath: repoFallbackFfmpegPath
});
export const ffprobeBinary = ffprobeStatic.path;

function runBinary(binary: string, args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(binary, args, { stdio: ["ignore", "pipe", "pipe"] });

    let stderr = "";
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });
    child.stdout.on("data", () => {
      // Intentionally ignored; commands are file-producing.
    });

    child.on("close", (code) => {
      if (code === 0) {
        resolve();
        return;
      }

      reject(new Error(stderr || `${binary} exited with code ${code}`));
    });
  });
}

export async function runFfmpeg(args: string[]): Promise<void> {
  await runBinary(ffmpegBinary, args);
}

export async function generateToneAsset(
  outputPath: string,
  options: { durationSeconds: number; frequencyHz: number; volume?: number }
): Promise<void> {
  mkdirSync(dirname(outputPath), { recursive: true });

  const volume = options.volume ?? 0.7;
  await runFfmpeg([
    "-y",
    "-f",
    "lavfi",
    "-i",
    `sine=frequency=${options.frequencyHz}:duration=${options.durationSeconds}:sample_rate=24000`,
    "-af",
    `volume=${volume}`,
    outputPath
  ]);
}

export async function generateNoiseAsset(
  outputPath: string,
  options: { durationSeconds: number; color?: string; volume?: number }
): Promise<void> {
  mkdirSync(dirname(outputPath), { recursive: true });

  const color = options.color ?? "white";
  const volume = options.volume ?? 0.5;
  await runFfmpeg([
    "-y",
    "-f",
    "lavfi",
    "-i",
    `anoisesrc=color=${color}:duration=${options.durationSeconds}:sample_rate=24000`,
    "-af",
    `volume=${volume}`,
    outputPath
  ]);
}

export interface MixAudioOptions {
  backgroundMusicPath?: string | null;
  backgroundVolume?: number;
  outputPath: string;
  sfxPath?: string | null;
  sfxVolume?: number;
  voicePath: string;
  voiceVolume?: number;
}

export async function mixAudio(options: MixAudioOptions): Promise<void> {
  mkdirSync(dirname(options.outputPath), { recursive: true });

  const args = ["-y", "-i", options.voicePath];
  const filterParts = [`[0:a]volume=${options.voiceVolume ?? 1}[voice]`];
  const inputs = ["[voice]"];

  if (options.backgroundMusicPath) {
    args.push("-i", options.backgroundMusicPath);
    filterParts.push(`[1:a]volume=${options.backgroundVolume ?? 0.18}[bg]`);
    inputs.push("[bg]");
  }

  if (options.sfxPath) {
    const index = options.backgroundMusicPath ? 2 : 1;
    args.push("-i", options.sfxPath);
    filterParts.push(`[${index}:a]volume=${options.sfxVolume ?? 0.45}[sfx]`);
    inputs.push("[sfx]");
  }

  filterParts.push(`${inputs.join("")}amix=inputs=${inputs.length}:normalize=0[outa]`);

  args.push(
    "-filter_complex",
    filterParts.join(";"),
    "-map",
    "[outa]",
    "-c:a",
    "pcm_s16le",
    options.outputPath
  );

  await runFfmpeg(args);
}
