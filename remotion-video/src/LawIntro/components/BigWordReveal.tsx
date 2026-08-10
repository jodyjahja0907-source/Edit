import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { PUNCH_SANS } from "../fonts";

/**
 * A single keyword takes over the middle of the screen at massive size
 * with a heavy spring bounce, plus a supporting icon that pops in beside
 * it. Used for the "HAKI" reveal beat from the brief's B-roll/theme
 * requirements (copyright/IP iconography reinforcing the theme).
 */
export const BigWordReveal: React.FC<{
  readonly word: string;
  readonly icon?: React.ReactNode;
  readonly color?: string;
}> = ({ word, icon, color = "#F5C542" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const wordSpring = spring({
    frame,
    fps,
    config: { damping: 9, stiffness: 180, mass: 0.7 },
    durationInFrames: 20,
  });
  const scale = interpolate(wordSpring, [0, 1], [0.3, 1]);

  const iconSpring = spring({
    frame: frame - 6,
    fps,
    config: { damping: 8, stiffness: 220, mass: 0.6 },
    durationInFrames: 18,
  });
  const iconScale = interpolate(iconSpring, [0, 1], [0, 1]);
  const iconOpacity = frame < 6 ? 0 : 1;

  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 24 }}>
        <div
          style={{
            opacity: iconOpacity,
            transform: `scale(${iconScale})`,
          }}
        >
          {icon}
        </div>
        <span
          style={{
            fontFamily: PUNCH_SANS,
            color,
            fontSize: 150,
            lineHeight: 1,
            transform: `scale(${scale})`,
            textShadow: "0 6px 30px rgba(0,0,0,0.55)",
            textTransform: "uppercase",
          }}
        >
          {word}
        </span>
      </div>
    </AbsoluteFill>
  );
};
