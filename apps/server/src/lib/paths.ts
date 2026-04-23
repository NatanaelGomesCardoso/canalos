import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = resolve(fileURLToPath(new URL("../../../../", import.meta.url)));

export const paths = {
  audioInboxDir: resolve(repoRoot, "assets/audio/inbox"),
  audioLibraryDir: resolve(repoRoot, "assets/audio/library"),
  databasePath: process.env.CANALOS_DATABASE_PATH
    ? resolve(process.env.CANALOS_DATABASE_PATH)
    : resolve(repoRoot, "data/db/canalos.sqlite"),
  docsAudioDir: resolve(repoRoot, "docs/audio"),
  docsCaptionsDir: resolve(repoRoot, "docs/captions"),
  docsCodexDir: resolve(repoRoot, "docs/codex"),
  docsSetupDir: resolve(repoRoot, "docs/setup"),
  docsTtsDir: resolve(repoRoot, "docs/tts"),
  jobsDir: resolve(repoRoot, "logs/jobs"),
  logDir: resolve(repoRoot, "logs"),
  remotionEntry: resolve(repoRoot, "packages/remotion/src/index.tsx"),
  remotionPublicRuntimeDir: resolve(repoRoot, "packages/remotion/public/runtime"),
  remotionRoot: resolve(repoRoot, "packages/remotion"),
  repoRoot,
  reportsDir: resolve(repoRoot, "data/reports"),
  outputTestDir: resolve(repoRoot, "output/test"),
  venvDir: resolve(repoRoot, ".venv"),
  venvPython: resolve(repoRoot, ".venv/bin/python")
};

export function ensureWorkspacePaths(): void {
  [
    paths.audioInboxDir,
    paths.audioLibraryDir,
    resolve(paths.databasePath, ".."),
    paths.docsAudioDir,
    paths.docsCaptionsDir,
    paths.docsCodexDir,
    paths.docsSetupDir,
    paths.docsTtsDir,
    paths.jobsDir,
    paths.logDir,
    paths.outputTestDir,
    paths.remotionPublicRuntimeDir,
    paths.reportsDir
  ].forEach((directory) => {
    mkdirSync(directory, { recursive: true });
  });
}

export function timestampSlug(): string {
  return new Date().toISOString().replace(/[-:.TZ]/g, "");
}
