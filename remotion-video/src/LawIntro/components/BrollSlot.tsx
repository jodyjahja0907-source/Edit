import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile } from "remotion";
import { assetExists } from "../assetExists";
import { IconCard } from "./IconCard";

/**
 * A B-roll beat that degrades gracefully: if `src` has actually been
 * dropped into public/, plays it (desaturated per the brief's "symbolic,
 * not stock footage of real people involved" requirement for
 * case-adjacent moments). Otherwise renders the reference-matching
 * IconCard placeholder so the timeline still cuts correctly and the gap
 * is obvious rather than a render crash.
 */
export const BrollSlot: React.FC<{
  readonly src: string;
  readonly fallbackIcon: React.ReactNode;
  readonly fallbackLabel: string;
  readonly desaturate?: boolean;
}> = ({ src, fallbackIcon, fallbackLabel, desaturate = true }) => {
  const exists = assetExists(src);

  if (!exists) {
    return <IconCard icon={fallbackIcon} label={fallbackLabel} />;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <OffthreadVideo
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: desaturate ? "grayscale(1) brightness(0.75) contrast(1.1)" : undefined,
        }}
      />
    </AbsoluteFill>
  );
};
