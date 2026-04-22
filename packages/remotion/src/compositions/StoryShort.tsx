import React from "react";

import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  spring,
  useCurrentFrame,
  useVideoConfig
} from "remotion";

import { normalizeRenderPayload, type RenderPayloadInput } from "../contracts";

function mediaSrc(path: string): string {
  return path.startsWith("/") ? staticFile(path.replace(/^\//, "")) : path;
}

export function StoryShort(props: RenderPayloadInput) {
  const payload = normalizeRenderPayload(props);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const titleScale = spring({ fps, frame, config: { damping: 200 } });
  const captionOpacity = interpolate(frame, [0, 12, 24], [0, 1, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp"
  });

  return (
    <AbsoluteFill
      style={{
        background: "linear-gradient(180deg, #0f172a 0%, #1d4ed8 55%, #f97316 100%)",
        color: "#f8fafc",
        fontFamily: "Georgia, serif",
        padding: 72
      }}
    >
      <Audio src={mediaSrc(payload.narrationPath)} />
      {payload.backgroundMusicPath ? (
        <Audio src={mediaSrc(payload.backgroundMusicPath)} volume={0.18} />
      ) : null}
      {payload.sfx.map((cue) => (
        <Sequence key={`${cue.path}-${cue.atMs}`} from={Math.max(0, Math.floor((cue.atMs / 1000) * fps))}>
          <Audio src={mediaSrc(cue.path)} volume={cue.volume ?? 0.45} />
        </Sequence>
      ))}
      <div
        style={{
          fontSize: 84,
          fontWeight: 700,
          letterSpacing: -2,
          lineHeight: 1,
          marginBottom: 48,
          transform: `scale(${titleScale})`
        }}
      >
        {payload.scriptTitle}
      </div>
      <div
        style={{
          display: "grid",
          gap: 20,
          marginTop: 20
        }}
      >
        {payload.segments.map((segment, index) => (
          <div
            key={`${segment}-${index}`}
            style={{
              background: "rgba(15, 23, 42, 0.35)",
              border: "1px solid rgba(248, 250, 252, 0.25)",
              borderRadius: 28,
              fontSize: 44,
              lineHeight: 1.25,
              padding: "26px 30px",
              transform: `translateX(${Math.max(0, 40 - frame * (index + 1) * 0.2)}px)`
            }}
          >
            {segment}
          </div>
        ))}
      </div>
      <div
        style={{
          alignItems: "center",
          alignSelf: "center",
          background: "rgba(255, 255, 255, 0.92)",
          borderRadius: 26,
          bottom: 72,
          color: "#0f172a",
          display: "flex",
          fontFamily: "Arial, sans-serif",
          fontSize: 46,
          fontWeight: 700,
          justifyContent: "center",
          left: 72,
          minHeight: 160,
          opacity: captionOpacity,
          padding: "24px 28px",
          position: "absolute",
          right: 72,
          textAlign: "center"
        }}
      >
        {payload.captions.find((cue) => {
          const currentMs = (frame / fps) * 1000;
          return currentMs >= cue.startMs && currentMs <= cue.endMs;
        })?.text ?? payload.captions.at(-1)?.text ?? ""}
      </div>
    </AbsoluteFill>
  );
}
