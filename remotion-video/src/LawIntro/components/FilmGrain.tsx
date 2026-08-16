import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";

/**
 * Subtle animated grain for a gritty, premium film texture. Generated at
 * runtime via an SVG feTurbulence filter (no external grain.png asset
 * needed) and composited with mix-blend-mode: overlay at low opacity.
 * The turbulence seed cycles every few frames so the grain crawls instead
 * of sitting static.
 */
export const FilmGrain: React.FC<{ readonly opacity?: number }> = ({
  opacity = 0.05,
}) => {
  const frame = useCurrentFrame();
  const seed = (frame % 6) + 1;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "overlay", opacity }}>
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        <filter id="grain-filter">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9"
            numOctaves="2"
            seed={seed}
            stitchTiles="stitch"
            result="noise"
          />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0.9 0 0 0 0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain-filter)" />
      </svg>
    </AbsoluteFill>
  );
};
