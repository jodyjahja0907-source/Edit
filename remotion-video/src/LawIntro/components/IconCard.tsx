import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ArrowDownIcon } from "./LegalIcons";
import { EDITORIAL_SERIF } from "../fonts";

/**
 * Full-bleed black "concept card" — icon in a rounded outline box, label
 * underneath, optional down-arrow. Matches the reference video's abstract
 * B-roll cards (see the "Think" card). Used both as a deliberate visual
 * beat and as the graceful fallback when a real B-roll clip isn't
 * available yet (see BrollSlot).
 */
export const IconCard: React.FC<{
  readonly icon: React.ReactNode;
  readonly label: string;
  readonly showArrow?: boolean;
}> = ({ icon, label, showArrow = true }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 160, mass: 0.6 },
    durationInFrames: 16,
  });
  const scale = interpolate(enter, [0, 1], [0.85, 1]);
  const opacity = interpolate(frame, [0, 8], [0, 1], { extrapolateRight: "clamp" });
  const arrowBob = Math.sin(frame / 8) * 4;

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <AbsoluteFill
        style={{
          alignItems: "center",
          justifyContent: "center",
          opacity,
          transform: `scale(${scale})`,
        }}
      >
        <div
          style={{
            border: "2px solid rgba(255,255,255,0.9)",
            borderRadius: 22,
            padding: "34px 40px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 18,
          }}
        >
          {icon}
          <span
            style={{
              color: "white",
              fontFamily: EDITORIAL_SERIF,
              fontStyle: "normal",
              fontWeight: 600,
              fontSize: 34,
              letterSpacing: "0.01em",
            }}
          >
            {label}
          </span>
        </div>
        {showArrow ? (
          <div style={{ marginTop: 26, transform: `translateY(${arrowBob}px)`, opacity: 0.85 }}>
            <ArrowDownIcon size={30} />
          </div>
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
