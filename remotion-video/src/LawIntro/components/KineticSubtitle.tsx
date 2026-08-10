import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { PUNCH_SANS } from "../fonts";
import { TranscriptWord } from "./KineticCaptionTrack";

const GOLD_GRADIENT =
  "linear-gradient(135deg, #fff6d8 0%, #f0c14b 32%, #b8860b 62%, #f5d67d 100%)";

/**
 * One kinetic word: springs up from below while scaling in, per the
 * "words animate in using spring, scaling up from below" spec. Highlighted
 * words render with a metallic-gold gradient fill instead of a flat
 * color, with a drop shadow standing in for the "subtle glow".
 */
export const KineticGoldWord: React.FC<{
  readonly text: string;
  readonly enterAtFrame: number;
  readonly highlight?: boolean;
  readonly fontSize?: number;
  readonly style?: React.CSSProperties;
}> = ({ text, enterAtFrame, highlight = false, fontSize = 48, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - enterAtFrame;

  const enter = spring({
    frame: local,
    fps,
    config: { damping: 13, stiffness: 210, mass: 0.5 },
    durationInFrames: 12,
  });
  const scale = interpolate(enter, [0, 1], [0.35, 1], { extrapolateLeft: "clamp" });
  const translateY = interpolate(enter, [0, 1], [46, 0], { extrapolateLeft: "clamp" });
  const opacity = interpolate(local, [0, 6], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <span
      style={{
        display: "inline-block",
        opacity: local < 0 ? 0 : opacity,
        transform: `translateY(${translateY}px) scale(${scale})`,
        transformOrigin: "50% 100%",
        fontFamily: PUNCH_SANS,
        fontSize,
        whiteSpace: "pre",
        ...(highlight
          ? {
              backgroundImage: GOLD_GRADIENT,
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
              filter: "drop-shadow(0 3px 10px rgba(184,134,11,0.55)) drop-shadow(0 1px 0 rgba(0,0,0,0.4))",
            }
          : {
              color: "white",
              textShadow: "0 2px 14px rgba(0,0,0,0.65)",
            }),
        ...style,
      }}
    >
      {text}
    </span>
  );
};

/**
 * The running dynamic-subtitle track: shows the currently spoken word(s)
 * centered at the bottom third. `forceHighlight` makes every word render
 * in gold (used for the motto typography-takeover beat); otherwise only
 * words in `highlightWords` glow gold/red.
 */
export const KineticSubtitle: React.FC<{
  readonly words: TranscriptWord[];
  readonly highlightWords?: string[];
  readonly forceHighlight?: boolean;
  readonly wordsOnScreen?: number;
  readonly fontSize?: number;
  readonly bottom?: number;
}> = ({
  words,
  highlightWords = [],
  forceHighlight = false,
  wordsOnScreen = 1,
  fontSize = 48,
  bottom = 340,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeMs = (frame / fps) * 1000;

  const activeIndex = words.findIndex((w) => timeMs >= w.startMs && timeMs < w.endMs);
  if (activeIndex === -1) {
    return null;
  }

  const visible = words.slice(Math.max(0, activeIndex - (wordsOnScreen - 1)), activeIndex + 1);
  const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  const highlightSet = new Set(highlightWords.map(normalize));

  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          bottom,
          display: "flex",
          gap: 14,
          maxWidth: "88%",
          justifyContent: "center",
          flexWrap: "wrap",
        }}
      >
        {visible.map((w) => (
          <KineticGoldWord
            key={`${w.startMs}-${w.text}`}
            text={w.text}
            enterAtFrame={Math.round((w.startMs / 1000) * fps)}
            highlight={forceHighlight || highlightSet.has(normalize(w.text))}
            fontSize={fontSize}
          />
        ))}
      </div>
    </AbsoluteFill>
  );
};
