import { getStaticFiles, staticFile } from "remotion";

/**
 * Checks whether a file dropped into public/ actually exists, so optional
 * B-roll/SFX assets can degrade gracefully instead of throwing a render
 * error when they haven't been supplied yet. Mirrors the pattern already
 * used in CaptionedVideo/index.tsx.
 */
export const assetExists = (relativePath: string): boolean => {
  const target = staticFile(relativePath);
  return getStaticFiles().some((f) => f.src === target);
};
