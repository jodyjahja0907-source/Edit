import { continueRender, delayRender, staticFile } from "remotion";
import { TheBoldFont, loadFont as loadBoldFont } from "../load-font";

// Editorial italic serif — the small, elegant word-by-word caption register
// used throughout the reference video (e.g. "dalam", "worry", "berpikir").
// Self-hosted (rather than fetched from Google Fonts at render time) since
// this sandbox's render browser doesn't trust the outbound proxy's CA,
// which breaks any runtime font CDN fetch.
export const EDITORIAL_SERIF = "PlayfairDisplayItalic";

// Bold display sans — the punchy hook/statement register (e.g. "krisis
// identitas"). Reuses the font already bundled for the TikTok template.
export const PUNCH_SANS = TheBoldFont;

let fontsLoaded = false;

export const loadLawIntroFonts = async (): Promise<void> => {
  if (fontsLoaded) {
    return;
  }
  fontsLoaded = true;

  const waitForFont = delayRender("Loading PlayfairDisplayItalic");
  const font = new FontFace(
    EDITORIAL_SERIF,
    `url('${staticFile("PlayfairDisplay-Italic-VF.woff2")}') format('woff2')`,
  );
  await font.load();
  document.fonts.add(font);
  continueRender(waitForFont);

  await loadBoldFont();
};
