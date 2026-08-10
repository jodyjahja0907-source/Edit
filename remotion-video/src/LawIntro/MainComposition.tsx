import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  Audio,
  CalculateMetadataFunction,
  Sequence,
  cancelRender,
  continueRender,
  delayRender,
  interpolate,
  OffthreadVideo,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { getVideoMetadata } from "@remotion/media-utils";
import { z } from "zod";
import { loadLawIntroFonts, PUNCH_SANS } from "./fonts";
import { SnapZoomContainer, ZoomKeyframe } from "./components/SnapZoomContainer";
import { TranscriptWord } from "./components/KineticCaptionTrack";
import { KineticGoldWord, KineticSubtitle } from "./components/KineticSubtitle";
import { GlassmorphismCard } from "./components/GlassmorphismCard";
import { Floating3DAsset } from "./components/Floating3DAsset";
import { DustParticles, MeshGradientBackground, WhipPanTransition } from "./components/OverlayEffects";
import { BrollSlot } from "./components/BrollSlot";
import { PictureInPicture } from "./components/PictureInPicture";
import { EmojiExplosion } from "./components/EmojiExplosion";
import { FilmGrain } from "./components/FilmGrain";
import { SafeAudio } from "./components/SafeAudio";
import { CopyrightIcon, DocumentIcon } from "./components/LegalIcons";
import {
  DARK_CASE_HIGHLIGHT_WORDS,
  DARK_CASE_ZOOM,
  FPS,
  HAKI_HIGHLIGHT_WORDS,
  HAKI_REVEAL_ZOOM,
  MOTTO_ZOOM,
  ROLE_MODEL_BAKER_FRAME,
  ROLE_MODEL_ECB_FRAME,
  ROLE_MODEL_IMF_FRAME,
  SECTIONS,
} from "./timeline";

export const lawIntroSchema = z.object({
  src: z.string(),
  name: z.string(),
  nim: z.string(),
  words: z.array(
    z.object({ text: z.string(), startMs: z.number(), endMs: z.number() }),
  ),
});

export const calculateLawIntroMetadata: CalculateMetadataFunction<
  z.infer<typeof lawIntroSchema>
> = async ({ props }) => {
  const metadata = await getVideoMetadata(props.src);
  return {
    fps: FPS,
    durationInFrames: Math.floor(metadata.durationInSeconds * FPS),
  };
};

const wordsInRange = (words: TranscriptWord[], startFrame: number, endFrame: number) => {
  const startMs = (startFrame / FPS) * 1000;
  const endMs = (endFrame / FPS) * 1000;
  return words
    .filter((w) => w.startMs >= startMs && w.startMs < endMs)
    .map((w) => ({ ...w, startMs: w.startMs - startMs, endMs: w.endMs - startMs }));
};

const sectionDuration = (section: { start: number; end: number | null }, videoEnd: number) =>
  (section.end ?? videoEnd) - section.start;

/**
 * Absolute-frame zoom keyframes for the single, always-mounted base video
 * layer. Combining every section's zoom spec here (instead of per-section
 * video instances) keeps the video — and its audio track, the primary
 * audio source per the brief — playing continuously with no restarts.
 */
const buildAbsoluteZoomKeyframes = (): ZoomKeyframe[] => [
  ...HAKI_REVEAL_ZOOM.map((kf) =>
    kf.type === "snap"
      ? { ...kf, frame: kf.frame + SECTIONS.hakiReveal.start }
      : { ...kf, fromFrame: kf.fromFrame + SECTIONS.hakiReveal.start, toFrame: kf.toFrame + SECTIONS.hakiReveal.start },
  ),
  ...MOTTO_ZOOM.map((kf) =>
    kf.type === "push"
      ? { ...kf, fromFrame: kf.fromFrame + SECTIONS.mottoTakeover.start, toFrame: kf.toFrame + SECTIONS.mottoTakeover.start }
      : kf,
  ),
  ...DARK_CASE_ZOOM.map((kf) =>
    kf.type === "push"
      ? { ...kf, fromFrame: kf.fromFrame + SECTIONS.darkCase.start, toFrame: kf.toFrame + SECTIONS.darkCase.start }
      : kf,
  ),
];

/** Dynamic saturate/contrast filter for the "true crime" beat — ramps in/out at the section edges. */
const useDarkCaseFilter = (frame: number) => {
  const { start, end } = SECTIONS.darkCase;
  const ramp = 24;
  const amount = interpolate(
    frame,
    [start, start + ramp, end - ramp, end],
    [0, 1, 1, 0],
    { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );
  const saturate = interpolate(amount, [0, 1], [1, 0.35]);
  const contrast = interpolate(amount, [0, 1], [1, 1.35]);
  return `saturate(${saturate}) contrast(${contrast})`;
};

/** Shrinks the base video into the bottom half between [start, end), for the role-model PiP beat. */
const PipShrink: React.FC<{
  readonly children: React.ReactNode;
  readonly start: number;
  readonly end: number;
}> = ({ children, start, end }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const inProgress = spring({
    frame: frame - start,
    fps,
    config: { damping: 18, stiffness: 120, mass: 0.8 },
    durationInFrames: 22,
  });
  const outProgress = spring({
    frame: frame - (end - 18),
    fps,
    config: { damping: 18, stiffness: 120, mass: 0.8 },
    durationInFrames: 18,
  });

  const active = frame >= start && frame < end;
  const shrink = active ? inProgress - outProgress : 0;
  const scale = interpolate(shrink, [0, 1], [1, 0.55], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: "50% 100%" }}>
      {children}
    </AbsoluteFill>
  );
};

export const MainComposition: React.FC<z.infer<typeof lawIntroSchema>> = ({
  src,
  name,
  nim,
  words,
}) => {
  const { durationInFrames: videoEnd } = useVideoConfig();
  const frame = useCurrentFrame();
  const [handle] = useState(() => delayRender("Loading LawIntro fonts"));

  useEffect(() => {
    loadLawIntroFonts()
      .then(() => continueRender(handle))
      .catch((e) => cancelRender(e));
  }, [handle]);

  const climaxJingoDuration = sectionDuration(SECTIONS.climaxJingo, videoEnd);
  const darkCaseFilter = useDarkCaseFilter(frame);

  return (
    <AbsoluteFill style={{ backgroundColor: "#0a0a0a" }}>
      <MeshGradientBackground />
      <DustParticles />

      {/* Base layer: the talking-head video, mounted once for the whole
          composition so audio never restarts across section cuts. */}
      <PipShrink start={ROLE_MODEL_BAKER_FRAME} end={SECTIONS.roleModel.end}>
        <SnapZoomContainer keyframes={buildAbsoluteZoomKeyframes()}>
          <OffthreadVideo
            src={src}
            style={{ width: "100%", height: "100%", objectFit: "cover", filter: darkCaseFilter }}
          />
        </SnapZoomContainer>
      </PipShrink>

      {/* --- Hook & Intro: "Halo semuanya... jadi advokat hakki." --- */}
      <Sequence from={SECTIONS.hook.start} durationInFrames={sectionDuration(SECTIONS.hook, videoEnd)}>
        <Sequence from={20}>
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 520 }}>
            <Floating3DAsset width={420} enterAtFrame={0}>
              <GlassmorphismCard goldAccent style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div
                  style={{
                    width: 54,
                    height: 54,
                    borderRadius: 12,
                    border: "1.5px solid #F5C542",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <CopyrightIcon size={30} />
                </div>
                <div style={{ display: "flex", flexDirection: "column" }}>
                  <span style={{ fontFamily: PUNCH_SANS, color: "white", fontSize: 26 }}>{name}</span>
                  <span style={{ color: "#F5C542", fontSize: 17, fontWeight: 600 }}>NIM {nim}</span>
                </div>
              </GlassmorphismCard>
            </Floating3DAsset>
          </AbsoluteFill>
        </Sequence>
        <SafeAudio src="sfx/swoosh.mp3" />
        <KineticSubtitle words={wordsInRange(words, SECTIONS.hook.start, SECTIONS.hook.end)} />
      </Sequence>

      {/* --- HAKI reveal + explainer: "hakki... hak kekayaan intelektual." --- */}
      <Sequence from={SECTIONS.hakiReveal.start} durationInFrames={sectionDuration(SECTIONS.hakiReveal, videoEnd)}>
        <KineticSubtitle
          words={wordsInRange(words, SECTIONS.hakiReveal.start, SECTIONS.hakiReveal.end)}
          highlightWords={HAKI_HIGHLIGHT_WORDS}
        />
        <Sequence durationInFrames={50}>
          <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 220 }}>
            <Floating3DAsset width={200} enterAtFrame={0} restTiltX={4} restTiltY={0}>
              <GlowingHakiIcon />
            </Floating3DAsset>
          </AbsoluteFill>
          <SafeAudio src="sfx/pop.mp3" />
        </Sequence>
      </Sequence>

      {/* Whip-pan transition into the B-roll problem beat. */}
      <Sequence from={SECTIONS.problem.start - 7} durationInFrames={14}>
        <WhipPanTransition />
        <SafeAudio src="sfx/swoosh.mp3" />
      </Sequence>

      {/* --- Problem / falling documents: "...gampang banget buat digiplak...benar." --- */}
      <Sequence from={SECTIONS.problem.start} durationInFrames={sectionDuration(SECTIONS.problem, videoEnd)}>
        <AbsoluteFill style={{ backgroundColor: "rgba(0,0,0,0.55)" }} />
        <FallingDocuments />
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 420 }}>
          <KineticGoldWord text="GAMPANG DIJIPLAK!" enterAtFrame={0} highlight fontSize={64} />
        </AbsoluteFill>
      </Sequence>

      {/* --- Motto lead-in, plain captions: "Itu yang jadi alasan..." --- */}
      <Sequence from={SECTIONS.mottoLeadIn.start} durationInFrames={sectionDuration(SECTIONS.mottoLeadIn, videoEnd)}>
        <KineticSubtitle words={wordsInRange(words, SECTIONS.mottoLeadIn.start, SECTIONS.mottoLeadIn.end)} />
      </Sequence>

      <Sequence from={SECTIONS.mottoTakeover.start - 7} durationInFrames={14}>
        <WhipPanTransition direction="right" />
      </Sequence>

      {/* --- Motto typography takeover: "karya tanpa perlindungan...potensi." (all gold) --- */}
      <Sequence from={SECTIONS.mottoTakeover.start} durationInFrames={sectionDuration(SECTIONS.mottoTakeover, videoEnd)}>
        <AbsoluteFill style={{ backgroundColor: "rgba(0,0,0,0.4)" }} />
        <KineticSubtitle
          words={wordsInRange(words, SECTIONS.mottoTakeover.start, SECTIONS.mottoTakeover.end)}
          forceHighlight
          wordsOnScreen={3}
          fontSize={58}
          bottom={560}
        />
      </Sequence>

      {/* --- Personality (ISTP), plain captions --- */}
      <Sequence from={SECTIONS.personality.start} durationInFrames={sectionDuration(SECTIONS.personality, videoEnd)}>
        <KineticSubtitle words={wordsInRange(words, SECTIONS.personality.start, SECTIONS.personality.end)} />
      </Sequence>

      {/* --- Role model, phase 1 — floating 3D assets: "Role model gue itu, Christine Lagarde..." --- */}
      <Sequence from={SECTIONS.roleModel.start} durationInFrames={ROLE_MODEL_BAKER_FRAME - SECTIONS.roleModel.start}>
        <AbsoluteFill style={{ alignItems: "flex-end", justifyContent: "flex-start", paddingTop: 100, paddingRight: 40 }}>
          <Floating3DAsset src={staticFile("assets/christine_lagarde.jpg")} width={280} enterAtFrame={6} />
        </AbsoluteFill>
        <Sequence from={ROLE_MODEL_ECB_FRAME - SECTIONS.roleModel.start}>
          <AbsoluteFill style={{ alignItems: "flex-start", justifyContent: "center", paddingLeft: 50 }}>
            <Floating3DAsset width={170} enterAtFrame={0} restTiltY={14}>
              <GlassmorphismCard goldAccent style={{ textAlign: "center", padding: 18 }}>
                <span style={{ fontFamily: PUNCH_SANS, color: "#F5C542", fontSize: 40, letterSpacing: 2 }}>
                  ECB
                </span>
              </GlassmorphismCard>
            </Floating3DAsset>
          </AbsoluteFill>
          <SafeAudio src="sfx/pop.mp3" />
        </Sequence>
        <Sequence from={ROLE_MODEL_IMF_FRAME - SECTIONS.roleModel.start}>
          <AbsoluteFill style={{ alignItems: "flex-start", justifyContent: "flex-end", paddingLeft: 50, paddingBottom: 580 }}>
            <Floating3DAsset
              src={staticFile("assets/imf_logo.jpg")}
              width={150}
              enterAtFrame={0}
              restTiltY={-14}
            />
          </AbsoluteFill>
          <SafeAudio src="sfx/pop.mp3" />
        </Sequence>
        <KineticSubtitle words={wordsInRange(words, SECTIONS.roleModel.start, ROLE_MODEL_BAKER_FRAME)} />
      </Sequence>

      {/* --- Role model, phase 2 — PiP + lower third: "...chairman di Baker dan MC Kenzie." --- */}
      <Sequence from={ROLE_MODEL_BAKER_FRAME} durationInFrames={SECTIONS.roleModel.end - ROLE_MODEL_BAKER_FRAME}>
        <PictureInPicture
          top={
            <BrollSlot
              src="broll/broll_baker.mp4"
              fallbackIcon={<DocumentIcon size={72} />}
              fallbackLabel="Baker & McKenzie"
              desaturate={false}
            />
          }
        />
        <AbsoluteFill style={{ alignItems: "flex-start", justifyContent: "flex-end", paddingBottom: 40, paddingLeft: 56 }}>
          <Floating3DAsset width={340} enterAtFrame={0} restTiltX={0} restTiltY={0}>
            <GlassmorphismCard goldAccent style={{ padding: "14px 20px" }}>
              <span style={{ fontFamily: PUNCH_SANS, color: "white", fontSize: 24 }}>Baker &amp; McKenzie</span>
            </GlassmorphismCard>
          </Floating3DAsset>
        </AbsoluteFill>
        <KineticSubtitle
          words={wordsInRange(words, ROLE_MODEL_BAKER_FRAME, SECTIONS.roleModel.end)}
          bottom={160}
        />
      </Sequence>

      <Sequence from={SECTIONS.darkCase.start - 7} durationInFrames={14}>
        <WhipPanTransition />
        <SafeAudio src="sfx/boom.mp3" />
        <SafeAudio src="sfx/riser.mp3" />
      </Sequence>

      {/* --- Dark legal case, symbolic visuals only: "kasus hukum tentang Jeffrey Epstein..." --- */}
      <Sequence from={SECTIONS.darkCase.start} durationInFrames={sectionDuration(SECTIONS.darkCase, videoEnd)}>
        <AbsoluteFill
          style={{
            pointerEvents: "none",
            background:
              "radial-gradient(ellipse at center, rgba(0,0,0,0) 38%, rgba(120,10,10,0.6) 100%)",
          }}
        />
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-start", paddingTop: 140 }}>
          <Floating3DAsset
            src={staticFile("assets/justice.jpg")}
            width={200}
            enterAtFrame={4}
            style={{ filter: "sepia(1) saturate(4) hue-rotate(-6deg) brightness(1.05)" }}
          />
        </AbsoluteFill>
        <KineticSubtitle
          words={wordsInRange(words, SECTIONS.darkCase.start, SECTIONS.darkCase.end)}
          highlightWords={DARK_CASE_HIGHLIGHT_WORDS}
        />
      </Sequence>

      {/* --- Resolve, plain captions: "Makanya gue pengen ada di posisi..." --- */}
      <Sequence from={SECTIONS.resolve.start} durationInFrames={sectionDuration(SECTIONS.resolve, videoEnd)}>
        <KineticSubtitle words={wordsInRange(words, SECTIONS.resolve.start, SECTIONS.resolve.end)} />
      </Sequence>

      {/* --- Climax calm outro: "Jadi, itu perkenalan singkat dari gue..." --- */}
      <Sequence from={SECTIONS.climaxCalm.start} durationInFrames={sectionDuration(SECTIONS.climaxCalm, videoEnd)}>
        <KineticSubtitle words={wordsInRange(words, SECTIONS.climaxCalm.start, SECTIONS.climaxCalm.end)} />
      </Sequence>

      {/* --- Climax Jingo chant: fast cuts, snap zoom, emoji burst toward camera --- */}
      <Sequence from={SECTIONS.climaxJingo.start} durationInFrames={climaxJingoDuration}>
        <SafeAudio src="sfx/swoosh.mp3" />
        <SafeAudio src="sfx/boom-cinematic.mp3" />
        <ClimaxBeat text="JINGO JINGO JINGO, HUKUM PALING JAGO!" />
        <EmojiExplosion emojis={["🔥", "👊"]} maxScale={3} durationInFrames={30} />
      </Sequence>

      {/* Global overlays, on top of everything, spanning the whole video. */}
      <FilmGrain opacity={0.045} />
      <Audio src={staticFile("sfx/dark_ambient_bgm.mp3")} volume={0.1} loop />
    </AbsoluteFill>
  );
};

const GlowingHakiIcon: React.FC = () => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      width: 200,
      height: 200,
      borderRadius: "50%",
      background: "radial-gradient(circle, rgba(245,197,66,0.35) 0%, rgba(245,197,66,0) 70%)",
    }}
  >
    <div style={{ filter: "drop-shadow(0 0 22px rgba(245,197,66,0.85))" }}>
      <CopyrightIcon size={96} />
    </div>
  </div>
);

const FallingDocuments: React.FC = () => {
  const frame = useCurrentFrame();
  const docs = [
    { enter: 0, y: 320, dir: 1 },
    { enter: 8, y: 700, dir: -1 },
    { enter: 16, y: 1080, dir: 1 },
    { enter: 24, y: 1440, dir: -1 },
  ];

  return (
    <>
      {docs.map((d, i) => {
        const local = frame - d.enter;
        const slide = interpolate(local, [0, 60], [d.dir * -700, d.dir * 700], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        const opacity = interpolate(local, [0, 10, 50, 60], [0, 1, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });

        return (
          <div
            key={i}
            style={{
              position: "absolute",
              top: d.y,
              left: "50%",
              opacity: local < 0 ? 0 : opacity,
              transform: `translateX(calc(-50% + ${slide}px)) rotate(${d.dir * 8}deg)`,
            }}
          >
            <Floating3DAsset width={190} enterAtFrame={d.enter} restTiltX={10} restTiltY={d.dir * 16}>
              <GlassmorphismCard style={{ padding: 16, width: 190 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {[100, 80, 90, 60].map((w, li) => (
                    <div key={li} style={{ height: 5, width: `${w}%`, background: "rgba(255,255,255,0.55)", borderRadius: 3 }} />
                  ))}
                </div>
              </GlassmorphismCard>
            </Floating3DAsset>
          </div>
        );
      })}
    </>
  );
};

const ClimaxBeat: React.FC<{ readonly text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const flashOn = Math.floor(frame / 4) % 2 === 0;

  const punch = spring({ frame, fps, config: { damping: 8, stiffness: 260, mass: 0.5 }, durationInFrames: 14 });
  const scale = interpolate(punch, [0, 1], [0.6, 1.08]);

  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ transform: `scale(${scale})`, opacity: flashOn ? 1 : 0.55, textAlign: "center", maxWidth: "88%" }}>
        <KineticGoldWord
          text={text}
          enterAtFrame={0}
          highlight
          fontSize={46}
          style={{ whiteSpace: "normal", display: "block" }}
        />
      </div>
    </AbsoluteFill>
  );
};
