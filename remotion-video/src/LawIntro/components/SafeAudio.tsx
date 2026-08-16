import React from "react";
import { Audio, staticFile } from "remotion";
import { assetExists } from "../assetExists";

/**
 * SFX placeholder that only actually renders <Audio> once the file has
 * been dropped into public/ — per the brief, SFX should be sparse and
 * intentional, and a missing placeholder file must not break the render.
 * Drop pop.mp3 / whoosh.mp3 / riser.mp3 / glitch.mp3 etc. into public/sfx/
 * to activate.
 */
export const SafeAudio: React.FC<{
  readonly src: string;
  readonly volume?: number;
}> = ({ src, volume = 1 }) => {
  if (!assetExists(src)) {
    return null;
  }
  return <Audio src={staticFile(src)} volume={volume} />;
};
