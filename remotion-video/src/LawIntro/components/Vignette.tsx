import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";

/**
 * Dark/red radial vignette for the "serious legal case" beat — signals a
 * heavier topic without showing any real footage of the people involved
 * (kept purely graphic per the brief's neutrality requirement).
 */
export const Vignette: React.FC<{
  readonly color?: string;
  readonly maxOpacity?: number;
  readonly rampInFrames?: number;
}> = ({ color = "180,20,20", maxOpacity = 0.55, rampInFrames = 30 }) => {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [0, rampInFrames], [0, maxOpacity], {
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 40%, rgba(${color},${opacity}) 100%)`,
      }}
    />
  );
};
