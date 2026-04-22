import { type AudioLibraryEntry } from "./catalog.js";

export function suggestTracks(entries: AudioLibraryEntry[], mood: string): AudioLibraryEntry[] {
  const desired = mood.toLowerCase().split(/\s+/).filter(Boolean);

  return entries
    .filter((entry) => entry.kind === "music")
    .sort((left, right) => {
      const leftScore = desired.filter((token) => left.tags.includes(token)).length;
      const rightScore = desired.filter((token) => right.tags.includes(token)).length;

      return rightScore - leftScore;
    })
    .slice(0, 3);
}

export function suggestSfx(entries: AudioLibraryEntry[], eventName: string): AudioLibraryEntry[] {
  const desired = eventName.toLowerCase().split(/\s+/).filter(Boolean);

  return entries
    .filter((entry) => entry.kind === "sfx")
    .sort((left, right) => {
      const leftScore = desired.filter((token) => left.tags.includes(token)).length;
      const rightScore = desired.filter((token) => right.tags.includes(token)).length;

      return rightScore - leftScore;
    })
    .slice(0, 3);
}
