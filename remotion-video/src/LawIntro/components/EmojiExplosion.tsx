import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";

/**
 * A burst of emoji particles radiating out from the center, driven purely
 * by trig + interpolate (no CSS animations, no external particle lib).
 * Each particle gets a deterministic angle/speed/rotation from `random()`
 * seeded by its index, so it's identical across renders.
 */
export const EmojiExplosion: React.FC<{
  readonly emojis: string[];
  readonly count?: number;
  readonly durationInFrames?: number;
  /** Peak scale particles reach mid-flight — bump toward 3 for a "bursting toward camera" feel. */
  readonly maxScale?: number;
}> = ({ emojis, count = 18, durationInFrames = 24, maxScale = 1.2 }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const cx = width / 2;
  const cy = height / 2;

  const progress = interpolate(frame, [0, durationInFrames], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  if (frame < 0 || frame > durationInFrames) {
    return null;
  }

  const opacity = interpolate(
    progress,
    [0, 0.15, 0.75, 1],
    [0, 1, 1, 0],
  );

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: count }).map((_, i) => {
        const angle = (i / count) * Math.PI * 2 + random(`angle-${i}`) * 0.6;
        const distance = interpolate(progress, [0, 1], [0, 260 + random(`dist-${i}`) * 260]);
        const x = cx + Math.cos(angle) * distance;
        const y = cy + Math.sin(angle) * distance;
        const rotation = interpolate(progress, [0, 1], [0, 180 + random(`rot-${i}`) * 360]);
        const scale = interpolate(progress, [0, 0.2, 1], [0.2, maxScale, maxScale * 0.75]);
        const emoji = emojis[i % emojis.length];

        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              fontSize: 54,
              opacity,
              transform: `translate(-50%, -50%) rotate(${rotation}deg) scale(${scale})`,
            }}
          >
            {emoji}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
