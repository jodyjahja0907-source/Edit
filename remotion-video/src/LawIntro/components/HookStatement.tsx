import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { EDITORIAL_SERIF, PUNCH_SANS } from "../fonts";

/**
 * The two-line stacked hook card used once at the top of the video (see
 * reference: small italic "bisa jadi" over bold caps "krisis identitas").
 * A fixed designed statement, not a word-by-word caption.
 */
export const HookStatement: React.FC<{
  readonly lead: string;
  readonly punch: string;
  readonly top?: number;
  readonly left?: number;
}> = ({ lead, punch, top = 140, left = 64 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 190, mass: 0.5 },
    durationInFrames: 14,
  });
  const translateY = interpolate(enter, [0, 1], [20, 0]);
  const opacity = interpolate(frame, [0, 8], [0, 1], { extrapolateRight: "clamp" });

  return (
    <div
      style={{
        position: "absolute",
        top,
        left,
        opacity,
        transform: `translateY(${translateY}px)`,
        display: "flex",
        flexDirection: "column",
        maxWidth: "70%",
      }}
    >
      <span
        style={{
          fontFamily: EDITORIAL_SERIF,
          fontStyle: "italic",
          fontWeight: 500,
          color: "white",
          fontSize: 32,
          textShadow: "0 2px 10px rgba(0,0,0,0.6)",
        }}
      >
        {lead}
      </span>
      <span
        style={{
          fontFamily: PUNCH_SANS,
          color: "white",
          fontSize: 52,
          lineHeight: 1.05,
          textShadow: "0 2px 12px rgba(0,0,0,0.6)",
        }}
      >
        {punch}
      </span>
    </div>
  );
};
