export type CompositionId = "historia-curta" | "whatif-curto";

export interface CaptionCue {
  endMs: number;
  startMs: number;
  text: string;
}

export interface RenderSfxCue {
  atMs: number;
  path: string;
  volume?: number;
}

export interface VisualAssetCue {
  path: string;
  type?: "image" | "video";
}

export interface RenderPayloadInput extends Record<string, unknown> {
  backgroundMusicPath?: string | null;
  captions: CaptionCue[];
  compositionId: CompositionId;
  durationInFrames?: number;
  fps?: number;
  height?: number;
  narrationPath: string;
  scriptTitle: string;
  segments: string[];
  sfx?: RenderSfxCue[];
  visualAssets?: VisualAssetCue[];
  width?: number;
}

export interface NormalizedRenderPayload extends RenderPayloadInput {
  backgroundMusicPath: string | null;
  durationInFrames: number;
  fps: number;
  height: number;
  sfx: RenderSfxCue[];
  visualAssets: VisualAssetCue[];
  width: number;
}

export function normalizeRenderPayload(input: RenderPayloadInput): NormalizedRenderPayload {
  const fps = input.fps ?? 30;
  const width = input.width ?? 1080;
  const height = input.height ?? 1920;
  const lastCaptionEnd = input.captions.at(-1)?.endMs ?? 0;
  const durationInFrames =
    input.durationInFrames ?? Math.max(300, Math.ceil(((lastCaptionEnd / 1000) + 2) * fps));

  return {
    ...input,
    backgroundMusicPath: input.backgroundMusicPath ?? null,
    durationInFrames,
    fps,
    height,
    sfx: input.sfx ?? [],
    visualAssets: input.visualAssets ?? [],
    width
  };
}
