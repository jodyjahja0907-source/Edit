import React from "react";
import { AbsoluteFill } from "remotion";

/**
 * The persistent rounded white border framing the whole canvas, matching
 * the reference video's "phone card" look. Purely decorative, sits above
 * everything else except transition flashes.
 */
export const FrameBorder: React.FC = () => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      border: "14px solid white",
      borderRadius: 46,
      boxSizing: "border-box",
    }}
  />
);
