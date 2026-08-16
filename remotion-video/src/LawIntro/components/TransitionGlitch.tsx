import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";

/**
 * A short RGB-split / digital-noise transition, meant to sit centered on a
 * cut point (e.g. Sequence A ends at frame X, this overlay plays from
 * X - durationInFrames/2 to X + durationInFrames/2, Sequence B starts at X).
 * Pure CSS/canvas-free — driven entirely by `random()` seeded off frame
 * number so it's deterministic across renders.
 */
export const TransitionGlitch: React.FC<{
  readonly durationInFrames?: number;
  readonly seed?: string;
}> = ({ durationInFrames = 10, seed = "glitch" }) => {
  const frame = useCurrentFrame();

  if (frame < 0 || frame > durationInFrames) {
    return null;
  }

  // Intensity envelope: quick ramp up, quick ramp down — a "hit", not a fade.
  const progress = frame / durationInFrames;
  const intensity = interpolate(
    progress,
    [0, 0.35, 0.65, 1],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

  const rInt = (n: number) => Math.round(random(`${seed}-${n}-${frame}`) * 100);
  const shiftX = interpolate(rInt(1), [0, 100], [-18, 18]) * intensity;
  const shiftY = interpolate(rInt(2), [0, 100], [-6, 6]) * intensity;
  const sliceCount = 6;

  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", opacity: intensity }}>
      {/* Chromatic aberration split */}
      <AbsoluteFill
        style={{
          backgroundColor: "rgba(255,0,60,0.35)",
          transform: `translateX(${shiftX}px)`,
          mixBlendMode: "screen",
        }}
      />
      <AbsoluteFill
        style={{
          backgroundColor: "rgba(0,200,255,0.3)",
          transform: `translateX(${-shiftX}px) translateY(${shiftY}px)`,
          mixBlendMode: "screen",
        }}
      />
      {/* Horizontal noise slices */}
      {Array.from({ length: sliceCount }).map((_, i) => {
        const sliceSeed = `${seed}-slice-${i}-${frame}`;
        const top = (i / sliceCount) * 100 + interpolate(rInt(10 + i), [0, 100], [-2, 2]);
        const height = 100 / sliceCount + interpolate(rInt(20 + i), [0, 100], [-1, 3]);
        const dx = interpolate(random(sliceSeed), [0, 1], [-40, 40]) * intensity;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              top: `${top}%`,
              left: 0,
              right: 0,
              height: `${height}%`,
              backgroundColor: "black",
              opacity: 0.5 * intensity * random(`${sliceSeed}-o`),
              transform: `translateX(${dx}px)`,
            }}
          />
        );
      })}
      {/* Flash */}
      <AbsoluteFill
        style={{
          backgroundColor: "white",
          opacity: Math.max(0, intensity - 0.7) * 0.6,
        }}
      />
    </AbsoluteFill>
  );
};
