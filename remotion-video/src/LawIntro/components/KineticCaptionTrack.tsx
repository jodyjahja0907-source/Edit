import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { KineticWord } from "./KineticWord";

export type TranscriptWord = {
  text: string;
  startMs: number;
  endMs: number;
};

/**
 * The running word-by-word caption track: at any instant shows only the
 * word(s) currently being spoken (per the reference video's "dalam" /
 * "worry" / "berpikir" single-word caption beats), popping each one in via
 * KineticWord. `highlightWords` marks specific words/keywords (matched
 * case-insensitively, punctuation-stripped) to glow into `highlightColor`.
 */
export const KineticCaptionTrack: React.FC<{
  readonly words: TranscriptWord[];
  readonly highlightWords?: string[];
  readonly highlightColor?: string;
  readonly bottom?: number;
  readonly wordsOnScreen?: number;
}> = ({ words, highlightWords = [], highlightColor, bottom = 340, wordsOnScreen = 1 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const timeMs = (frame / fps) * 1000;

  const activeIndex = words.findIndex(
    (w) => timeMs >= w.startMs && timeMs < w.endMs,
  );
  if (activeIndex === -1) {
    return null;
  }

  const visible = words.slice(
    Math.max(0, activeIndex - (wordsOnScreen - 1)),
    activeIndex + 1,
  );

  const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  const highlightSet = new Set(highlightWords.map(normalize));

  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center" }}>
      <div
        style={{
          position: "absolute",
          bottom,
          display: "flex",
          gap: 12,
          maxWidth: "88%",
          justifyContent: "center",
          flexWrap: "wrap",
        }}
      >
        {visible.map((w) => (
          <KineticWord
            key={`${w.startMs}-${w.text}`}
            text={w.text}
            enterAtFrame={Math.round((w.startMs / 1000) * fps)}
            variant="serif"
            highlight={highlightSet.has(normalize(w.text))}
            highlightColor={highlightColor}
          />
        ))}
      </div>
    </AbsoluteFill>
  );
};
