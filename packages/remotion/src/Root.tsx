import React from "react";

import { Composition } from "remotion";

import { StoryShort } from "./compositions/StoryShort";
import { WhatIfShort } from "./compositions/WhatIfShort";
import { normalizeRenderPayload } from "./contracts";

const defaultProps = normalizeRenderPayload({
  captions: [{ endMs: 1800, startMs: 0, text: "CanalOS render test" }],
  compositionId: "historia-curta",
  narrationPath: "/runtime/placeholder/narration.wav",
  scriptTitle: "CanalOS Vertical Render",
  segments: ["Hook forte", "Desenvolvimento curto", "Fecho com CTA"]
});

function calculateMetadata(props: unknown) {
  const normalized = normalizeRenderPayload(props as typeof defaultProps);
  return {
    durationInFrames: normalized.durationInFrames,
    fps: normalized.fps,
    height: normalized.height,
    width: normalized.width
  };
}

export function RemotionRoot() {
  return (
    <>
      <Composition
        id="historia-curta"
        component={StoryShort}
        defaultProps={defaultProps}
        durationInFrames={defaultProps.durationInFrames}
        fps={defaultProps.fps}
        height={defaultProps.height}
        width={defaultProps.width}
        calculateMetadata={({ props }) => calculateMetadata(props)}
      />
      <Composition
        id="whatif-curto"
        component={WhatIfShort}
        defaultProps={{ ...defaultProps, compositionId: "whatif-curto" }}
        durationInFrames={defaultProps.durationInFrames}
        fps={defaultProps.fps}
        height={defaultProps.height}
        width={defaultProps.width}
        calculateMetadata={({ props }) => calculateMetadata(props)}
      />
    </>
  );
}
