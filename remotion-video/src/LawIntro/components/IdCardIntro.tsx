import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { EDITORIAL_SERIF, PUNCH_SANS } from "../fonts";
import { ScaleIcon } from "./LegalIcons";

/**
 * A slim ID-card graphic sliding in from the left with motion blur on the
 * way in, per the brief's request for a supporting graphic during the
 * self-introduction line. Kept in the same restrained palette as the rest
 * of the piece (thin gold rule, not a neon glass panel).
 */
export const IdCardIntro: React.FC<{
  readonly name: string;
  readonly nim: string;
  readonly faculty?: string;
}> = ({ name, nim, faculty = "Fakultas Hukum" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 15, stiffness: 140, mass: 0.7 },
    durationInFrames: 20,
  });
  const translateX = interpolate(enter, [0, 1], [-420, 0]);
  const blur = interpolate(enter, [0, 0.5, 1], [10, 4, 0], {
    extrapolateRight: "clamp",
  });
  const opacity = interpolate(frame, [0, 6], [0, 1], { extrapolateRight: "clamp" });

  return (
    <div
      style={{
        position: "absolute",
        left: 56,
        bottom: 470,
        opacity,
        transform: `translateX(${translateX}px)`,
        filter: `blur(${blur}px)`,
        width: 420,
        borderRadius: 20,
        background: "rgba(20,20,20,0.55)",
        backdropFilter: "blur(14px)",
        border: "1px solid rgba(255,255,255,0.35)",
        padding: 22,
        display: "flex",
        alignItems: "center",
        gap: 16,
        boxShadow: "0 10px 30px rgba(0,0,0,0.4)",
      }}
    >
      <div
        style={{
          width: 56,
          height: 56,
          borderRadius: 12,
          border: "1.5px solid #F5C542",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        <ScaleIcon size={30} />
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <span style={{ fontFamily: PUNCH_SANS, color: "white", fontSize: 26 }}>{name}</span>
        <span
          style={{
            fontFamily: EDITORIAL_SERIF,
            fontStyle: "italic",
            color: "rgba(255,255,255,0.85)",
            fontSize: 17,
          }}
        >
          NIM {nim} — {faculty}
        </span>
      </div>
    </div>
  );
};
