import { ZoomKeyframe } from "./components/SnapZoomContainer";

export const FPS = 60;

const f = (ms: number) => Math.round((ms / 1000) * FPS);

/**
 * Section boundaries in frames at 60fps, derived from the REAL Whisper
 * transcript of public/main_video.json (word-level timestamps), not
 * guessed durations. See the timestamps this maps to:
 *  - hook: 0 - "...jadi advokat" (before the word "hakki.")
 *  - hakiReveal: "hakki." - "...banyak banget karya orang" (HAKI explainer)
 *  - problem: "banyak banget karya orang...digiplak...dengan benar." (B-roll cutaway)
 *  - mottoLeadIn: "Itu yang jadi alasan..." - second "moto" mention (plain captions)
 *  - mottoTakeover: "moto hidup gue itu, karya tanpa perlindungan...potensi." (big text)
 *  - personality: "Ini juga nyambung...role model guys." (plain captions)
 *  - roleModel: "Role model gue itu, Christine Lagarde..." (PiP)
 *  - darkCase: "kasus hukum tentang Jeffrey Epstein..." - "...makin mantep" (vignette)
 *  - resolve: "Makanya gue pengen..." - "...di atas kertas doang." (plain captions)
 *  - climaxCalm: "Jadi, itu perkenalan singkat..." (plain captions, winding down)
 *  - climaxJingo: "Jingo Jingo Jingo, hukum paling jago. Terima kasih." (open-ended, clamped to video end)
 */
export const SECTIONS = {
  hook: { start: 0, end: f(24630) },
  hakiReveal: { start: f(24630), end: f(43710) },
  problem: { start: f(43710), end: f(52600) },
  mottoLeadIn: { start: f(52600), end: f(68730) },
  mottoTakeover: { start: f(68730), end: f(75100) },
  personality: { start: f(75100), end: f(91100) },
  roleModel: { start: f(91100), end: f(139550) },
  darkCase: { start: f(139550), end: f(191330) },
  resolve: { start: f(191330), end: f(202100) },
  climaxCalm: { start: f(202100), end: f(208100) },
  climaxJingo: { start: f(208100), end: null as number | null }, // open-ended, clamped to video end
} as const;

export const HAKI_REVEAL_ZOOM: ZoomKeyframe[] = [
  { type: "snap", frame: 0, scale: 1.15, durationInFrames: 26 },
];

export const MOTTO_ZOOM: ZoomKeyframe[] = [
  {
    type: "push",
    fromFrame: 0,
    toFrame: SECTIONS.mottoTakeover.end - SECTIONS.mottoTakeover.start,
    fromScale: 1,
    toScale: 1.04,
  },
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

// Case-insensitive, punctuation-stripped match against the transcript.
export const HAKI_HIGHLIGHT_WORDS = ["hakki", "hak", "kekayaan", "intelektual"];
export const MOTTO_HIGHLIGHT_WORDS = ["perlindungan", "anganangan", "aksi", "potensi"];
export const DARK_CASE_HIGHLIGHT_WORDS = [
  "epstein",
  "jarat",
  "jerat",
  "lemah",
  "internasional",
  "sistem",
];

// Exact mention timestamps within the roleModel section, for popping up
// the ECB/IMF/Baker & McKenzie assets right as each is name-checked.
export const ROLE_MODEL_ECB_FRAME = f(96790);
export const ROLE_MODEL_IMF_FRAME = f(98690);
export const ROLE_MODEL_BAKER_FRAME = f(103410);
