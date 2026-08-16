import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { EDITORIAL_SERIF, PUNCH_SANS } from "../fonts";

/**
 * Clean, minimal name/title graphic per brief point 4: "Jody Jahja —
 * Mahasiswa Fakultas Hukum". Slides in from the left and holds.
 */
export const LowerThird: React.FC<{
  readonly name: string;
  readonly title: string;
  readonly bottom?: number;
}> = ({ name, title, bottom = 220 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 170, mass: 0.6 },
    durationInFrames: 16,
  });
  const translateX = interpolate(enter, [0, 1], [-60, 0]);
  const opacity = interpolate(frame, [0, 8], [0, 1], { extrapolateRight: "clamp" });

  return (
    <div
      style={{
        position: "absolute",
        left: 64,
        bottom,
        opacity,
        transform: `translateX(${translateX}px)`,
        display: "flex",
        alignItems: "center",
        gap: 14,
      }}
    >
      <div style={{ width: 4, height: 52, backgroundColor: "#F5C542" }} />
      <div style={{ display: "flex", flexDirection: "column" }}>
        <span
          style={{
            fontFamily: PUNCH_SANS,
            color: "white",
            fontSize: 40,
            lineHeight: 1,
            textShadow: "0 2px 10px rgba(0,0,0,0.6)",
          }}
        >
          {name}
        </span>
        <span
          style={{
            fontFamily: EDITORIAL_SERIF,
            fontStyle: "italic",
            fontWeight: 500,
            color: "rgba(255,255,255,0.85)",
            fontSize: 24,
            marginTop: 2,
          }}
        >
          {title}
        </span>
      </div>
    </div>
  );
};
