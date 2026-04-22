import React from "react";

import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig
} from "remotion";

import { normalizeRenderPayload, type RenderPayloadInput } from "../contracts";

function mediaSrc(path: string): string {
  return path.startsWith("/") ? staticFile(path.replace(/^\//, "")) : path;
}

export function WhatIfShort(props: RenderPayloadInput) {
  const payload = normalizeRenderPayload(props);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const questionReveal = interpolate(frame, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp"
  });

  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(circle at top, rgba(16, 185, 129, 0.28), transparent 35%), linear-gradient(180deg, #111827 0%, #0f766e 100%)",
        color: "#ecfeff",
        fontFamily: "Trebuchet MS, sans-serif",
        padding: 72
      }}
    >
      <Audio src={mediaSrc(payload.narrationPath)} />
      {payload.backgroundMusicPath ? (
        <Audio src={mediaSrc(payload.backgroundMusicPath)} volume={0.2} />
      ) : null}
      {payload.sfx.map((cue) => (
        <Sequence key={`${cue.path}-${cue.atMs}`} from={Math.max(0, Math.floor((cue.atMs / 1000) * fps))}>
          <Audio src={mediaSrc(cue.path)} volume={cue.volume ?? 0.4} />
        </Sequence>
      ))}
      <div
        style={{
          display: "inline-flex",
          fontSize: 34,
          fontWeight: 700,
          letterSpacing: 2,
          marginBottom: 28,
          opacity: questionReveal,
          textTransform: "uppercase"
        }}
      >
        WHAT IF
      </div>
      <div
        style={{
          fontSize: 92,
          fontWeight: 800,
          letterSpacing: -3,
          lineHeight: 0.95,
          marginBottom: 42,
          maxWidth: 840
        }}
      >
        {payload.scriptTitle}
      </div>
      <div
        style={{
          background: "rgba(17, 24, 39, 0.42)",
          border: "1px solid rgba(236, 254, 255, 0.18)",
          borderRadius: 32,
          display: "grid",
          gap: 18,
          padding: "28px 32px"
        }}
      >
        {payload.segments.map((segment, index) => (
          <div
            key={`${segment}-${index}`}
            style={{
              fontSize: 42,
              lineHeight: 1.2,
              opacity: interpolate(frame, [index * 18, index * 18 + 18], [0.2, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp"
              })
            }}
          >
            {segment}
          </div>
        ))}
      </div>
      <div
        style={{
          background: "rgba(236, 254, 255, 0.94)",
          borderRadius: 28,
          bottom: 72,
          color: "#111827",
          fontSize: 48,
          fontWeight: 700,
          left: 72,
          lineHeight: 1.2,
          padding: "26px 30px",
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
