import React from "react";
import {
  interpolate,
  interpolateColors,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { EDITORIAL_SERIF, PUNCH_SANS } from "../fonts";

export type KineticWordVariant = "serif" | "punch";

/**
 * A single animated caption word/phrase. Mirrors the reference video's two
 * caption registers:
 *  - "serif": small italic editorial captions that pop in one at a time,
 *    synced to individual spoken words (see reference frames: "dalam",
 *    "worry", "berpikir").
 *  - "punch": bold, larger hook/statement lines (see reference: "krisis
 *    identitas").
 *
 * Entrance is a spring on scale (0 -> 1) plus a slight upward translate,
 * per the "words animate in, don't just appear" requirement. Highlighted
 * words transition color via interpolateColors instead of a snap cut.
 */
export const KineticWord: React.FC<{
  readonly text: string;
  /** Frame (relative to the parent Sequence) this word should start entering on. */
  readonly enterAtFrame: number;
  readonly variant?: KineticWordVariant;
  readonly highlight?: boolean;
  readonly highlightColor?: string;
  readonly baseColor?: string;
  readonly fontSize?: number;
  readonly enterDurationInFrames?: number;
  readonly style?: React.CSSProperties;
}> = ({
  text,
  enterAtFrame,
  variant = "serif",
  highlight = false,
  highlightColor = "#F5C542",
  baseColor = "#FFFFFF",
  fontSize,
  enterDurationInFrames = 10,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const localFrame = frame - enterAtFrame;

  const entrance = spring({
    frame: localFrame,
    fps,
    config: { damping: 14, stiffness: 200, mass: 0.5 },
    durationInFrames: enterDurationInFrames,
  });

  const scale = interpolate(entrance, [0, 1], [0.4, 1], {
    extrapolateLeft: "clamp",
  });
  const translateY = interpolate(entrance, [0, 1], [28, 0], {
    extrapolateLeft: "clamp",
  });
  const opacity = interpolate(localFrame, [0, enterDurationInFrames * 0.6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Color settles into the highlight tone slightly after the pop-in, giving
  // a soft "glow on" rather than an instant cut to color.
  const colorProgress = interpolate(
    localFrame,
    [enterDurationInFrames * 0.4, enterDurationInFrames * 1.4],
    [0, 1],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const color = highlight
    ? interpolateColors(colorProgress, [0, 1], [baseColor, highlightColor])
    : baseColor;

  const isPunch = variant === "punch";

  return (
    <span
      style={{
        display: "inline-block",
        opacity: localFrame < 0 ? 0 : opacity,
        transform: `translateY(${translateY}px) scale(${scale})`,
        transformOrigin: "50% 100%",
        fontFamily: isPunch ? PUNCH_SANS : EDITORIAL_SERIF,
        fontStyle: isPunch ? "normal" : "italic",
        fontWeight: isPunch ? 900 : 500,
        fontSize: fontSize ?? (isPunch ? 68 : 46),
        color,
        lineHeight: 1.15,
        letterSpacing: isPunch ? "-0.01em" : "0em",
        textShadow: isPunch
          ? "0 2px 18px rgba(0,0,0,0.55)"
          : "0 2px 10px rgba(0,0,0,0.65)",
        whiteSpace: "pre",
        ...style,
      }}
    >
      {text}
    </span>
  );
};
