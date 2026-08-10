import { ZoomKeyframe } from "./components/SnapZoomContainer";

/**
 * Section boundaries in frames at 60fps, following the client's own
 * section breakdown (which lines up almost exactly with the ± 3:31 raw
 * footage duration). `end` for the final section is left open — the
 * MainComposition clamps it to the actual video duration from
 * calculateMetadata instead of a hardcoded number.
 */
export const FPS = 60;

export const SECTIONS = {
  hook: { start: 0, end: 15 * FPS },
  hakiReveal: { start: 15 * FPS, end: 40 * FPS },
  problem: { start: 40 * FPS, end: 60 * FPS },
  motto: { start: 60 * FPS, end: 88 * FPS },
  roleModel: { start: 88 * FPS, end: 130 * FPS },
  darkCase: { start: 130 * FPS, end: 190 * FPS },
  climax: { start: 190 * FPS, end: null as number | null }, // open-ended, clamped to video end
} as const;

export const HAKI_REVEAL_ZOOM: ZoomKeyframe[] = [
  { type: "snap", frame: 0, scale: 1.15, durationInFrames: 26 },
];

export const MOTTO_ZOOM: ZoomKeyframe[] = [
  { type: "push", fromFrame: 0, toFrame: SECTIONS.motto.end - SECTIONS.motto.start, fromScale: 1, toScale: 1.03 },
];

export const DARK_CASE_ZOOM: ZoomKeyframe[] = [
  {
    type: "push",
    fromFrame: 0,
    toFrame: SECTIONS.darkCase.end - SECTIONS.darkCase.start,
    fromScale: 1,
    toScale: 1.2,
  },
];

export const HIGHLIGHT_WORDS = [
  "HAKI",
  "hak",
  "cipta",
  "kekayaan",
  "intelektual",
  "hukum",
  "jaminan",
];

export const DARK_CASE_HIGHLIGHT_WORDS = [
  "sistem",
  "hukum",
  "internasional",
  "lolos",
  "jerat",
];
