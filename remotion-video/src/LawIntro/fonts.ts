import {
  fontFamily as playfairFontFamily,
  loadFont as loadPlayfair,
} from "@remotion/google-fonts/PlayfairDisplay";
import { TheBoldFont, loadFont as loadBoldFont } from "../load-font";

// Editorial italic serif — the small, elegant word-by-word caption register
// used throughout the reference video (e.g. "dalam", "worry", "berpikir").
export const EDITORIAL_SERIF = playfairFontFamily;

// Bold display sans — the punchy hook/statement register (e.g. "krisis
// identitas"). Reuses the font already bundled for the TikTok template.
export const PUNCH_SANS = TheBoldFont;

let fontsLoaded = false;

export const loadLawIntroFonts = async (): Promise<void> => {
  if (fontsLoaded) {
    return;
  }
  fontsLoaded = true;
  const { waitUntilDone } = loadPlayfair("italic", { weights: ["500", "600"] });
  await Promise.all([waitUntilDone(), loadBoldFont()]);
};
