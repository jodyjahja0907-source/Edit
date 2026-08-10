import React, { useEffect, useState } from "react";
import {
  AbsoluteFill,
  CalculateMetadataFunction,
  Sequence,
  cancelRender,
  continueRender,
  delayRender,
  interpolate,
  OffthreadVideo,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { getVideoMetadata } from "@remotion/media-utils";
import { z } from "zod";
import { loadLawIntroFonts } from "./fonts";
import { SnapZoomContainer, ZoomKeyframe } from "./components/SnapZoomContainer";
import { KineticCaptionTrack, TranscriptWord } from "./components/KineticCaptionTrack";
import { HookStatement } from "./components/HookStatement";
import { IdCardIntro } from "./components/IdCardIntro";
import { BigWordReveal } from "./components/BigWordReveal";
import { KineticWord } from "./components/KineticWord";
import { BrollSlot } from "./components/BrollSlot";
import { LowerThird } from "./components/LowerThird";
import { PictureInPicture } from "./components/PictureInPicture";
import { Vignette } from "./components/Vignette";
import { EmojiExplosion } from "./components/EmojiExplosion";
import { TransitionGlitch } from "./components/TransitionGlitch";
import { FilmGrain } from "./components/FilmGrain";
import { FrameBorder } from "./components/FrameBorder";
import { SafeAudio } from "./components/SafeAudio";
import { CopyrightIcon, CourthouseIcon, DocumentIcon, GavelIcon } from "./components/LegalIcons";
import {
  DARK_CASE_HIGHLIGHT_WORDS,
  DARK_CASE_ZOOM,
  FPS,
  HAKI_HIGHLIGHT_WORDS,
  HAKI_REVEAL_ZOOM,
  MOTTO_HIGHLIGHT_WORDS,
  MOTTO_ZOOM,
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

const PipShrink: React.FC<{ readonly children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { start, end } = SECTIONS.roleModel;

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
  const [handle] = useState(() => delayRender("Loading LawIntro fonts"));

  useEffect(() => {
    loadLawIntroFonts()
      .then(() => continueRender(handle))
      .catch((e) => cancelRender(e));
  }, [handle]);

  const climaxJingoDuration = sectionDuration(SECTIONS.climaxJingo, videoEnd);

  return (
    <AbsoluteFill style={{ backgroundColor: "black" }}>
      {/* Base layer: the talking-head video, mounted once for the whole
          composition so audio never restarts across section cuts. */}
      <PipShrink>
        <SnapZoomContainer keyframes={buildAbsoluteZoomKeyframes()}>
          <OffthreadVideo src={src} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </SnapZoomContainer>
      </PipShrink>

      {/* --- Hook & Intro: "Halo semuanya... jadi advokat hakki." --- */}
      <Sequence from={SECTIONS.hook.start} durationInFrames={sectionDuration(SECTIONS.hook, videoEnd)}>
        <HookStatement lead="video perkenalan" punch="Fakultas Hukum" />
        <Sequence from={20}>
          <IdCardIntro name={name} nim={nim} />
        </Sequence>
        <SafeAudio src="sfx/whoosh.mp3" />
        <KineticCaptionTrack words={wordsInRange(words, SECTIONS.hook.start, SECTIONS.hook.end)} />
      </Sequence>

      {/* --- HAKI reveal + explainer: "hakki... hak kekayaan intelektual." --- */}
      <Sequence from={SECTIONS.hakiReveal.start} durationInFrames={sectionDuration(SECTIONS.hakiReveal, videoEnd)}>
        <KineticCaptionTrack
          words={wordsInRange(words, SECTIONS.hakiReveal.start, SECTIONS.hakiReveal.end)}
          highlightWords={HAKI_HIGHLIGHT_WORDS}
        />
        <Sequence durationInFrames={40}>
          <BigWordReveal word="HAKI" icon={<CopyrightIcon size={72} />} />
          <SafeAudio src="sfx/pop.mp3" />
          <SafeAudio src="sfx/ding.mp3" />
        </Sequence>
      </Sequence>

      {/* Glitch transition into the B-roll problem beat. */}
      <Sequence from={SECTIONS.problem.start - 6} durationInFrames={12}>
        <TransitionGlitch seed="to-problem" />
        <SafeAudio src="sfx/glitch.mp3" />
      </Sequence>

      {/* --- Problem / B-Roll: "...gampang banget buat digiplak...benar." --- */}
      <Sequence from={SECTIONS.problem.start} durationInFrames={sectionDuration(SECTIONS.problem, videoEnd)}>
        <BrollSlot
          src="broll/broll_copying.mp4"
          fallbackIcon={<DocumentIcon size={72} />}
          fallbackLabel="Karya Tanpa Izin"
        />
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "flex-end", paddingBottom: 420 }}>
          <JitterText text="GAMPANG DIJIPLAK!" />
        </AbsoluteFill>
      </Sequence>

      {/* --- Motto lead-in, plain captions: "Itu yang jadi alasan..." --- */}
      <Sequence from={SECTIONS.mottoLeadIn.start} durationInFrames={sectionDuration(SECTIONS.mottoLeadIn, videoEnd)}>
        <KineticCaptionTrack words={wordsInRange(words, SECTIONS.mottoLeadIn.start, SECTIONS.mottoLeadIn.end)} />
      </Sequence>

      <Sequence from={SECTIONS.mottoTakeover.start - 6} durationInFrames={12}>
        <TransitionGlitch seed="to-motto" />
      </Sequence>

      {/* --- Motto typography takeover: "karya tanpa perlindungan...potensi." --- */}
      <Sequence from={SECTIONS.mottoTakeover.start} durationInFrames={sectionDuration(SECTIONS.mottoTakeover, videoEnd)}>
        <AbsoluteFill style={{ backgroundColor: "rgba(0,0,0,0.35)" }} />
        <KineticCaptionTrack
          words={wordsInRange(words, SECTIONS.mottoTakeover.start, SECTIONS.mottoTakeover.end)}
          highlightWords={MOTTO_HIGHLIGHT_WORDS}
          wordsOnScreen={3}
          bottom={560}
        />
      </Sequence>

      {/* --- Personality (ISTP), plain captions --- */}
      <Sequence from={SECTIONS.personality.start} durationInFrames={sectionDuration(SECTIONS.personality, videoEnd)}>
        <KineticCaptionTrack words={wordsInRange(words, SECTIONS.personality.start, SECTIONS.personality.end)} />
      </Sequence>

      {/* --- Role model / PiP: "Role model gue itu, Christine Lagarde..." --- */}
      <Sequence from={SECTIONS.roleModel.start} durationInFrames={sectionDuration(SECTIONS.roleModel, videoEnd)}>
        <PictureInPicture
          top={
            <BrollSlot
              src="broll/broll_lagarde.mp4"
              fallbackIcon={<GavelIcon size={64} />}
              fallbackLabel="Role Model"
              desaturate={false}
            />
          }
        />
        <LowerThird name="Christine Lagarde" title="Ex-Director IMF" bottom={1000} />
        <KineticCaptionTrack
          words={wordsInRange(words, SECTIONS.roleModel.start, SECTIONS.roleModel.end)}
          bottom={160}
        />
      </Sequence>

      <Sequence from={SECTIONS.darkCase.start - 6} durationInFrames={12}>
        <TransitionGlitch seed="to-darkcase" />
        <SafeAudio src="sfx/riser.mp3" />
      </Sequence>

      {/* --- Dark legal case, symbolic visuals only: "kasus hukum tentang Jeffrey Epstein..." --- */}
      <Sequence from={SECTIONS.darkCase.start} durationInFrames={sectionDuration(SECTIONS.darkCase, videoEnd)}>
        <BrollSlot
          src="broll/broll_justice.mp4"
          fallbackIcon={<CourthouseIcon size={76} />}
          fallbackLabel="Sistem Hukum Internasional"
        />
        <Vignette />
        <KineticCaptionTrack
          words={wordsInRange(words, SECTIONS.darkCase.start, SECTIONS.darkCase.end)}
          highlightWords={DARK_CASE_HIGHLIGHT_WORDS}
          highlightColor="#E5484D"
        />
      </Sequence>

      {/* --- Resolve, plain captions: "Makanya gue pengen ada di posisi..." --- */}
      <Sequence from={SECTIONS.resolve.start} durationInFrames={sectionDuration(SECTIONS.resolve, videoEnd)}>
        <KineticCaptionTrack words={wordsInRange(words, SECTIONS.resolve.start, SECTIONS.resolve.end)} />
      </Sequence>

      {/* --- Climax calm outro: "Jadi, itu perkenalan singkat dari gue..." --- */}
      <Sequence from={SECTIONS.climaxCalm.start} durationInFrames={sectionDuration(SECTIONS.climaxCalm, videoEnd)}>
        <KineticCaptionTrack words={wordsInRange(words, SECTIONS.climaxCalm.start, SECTIONS.climaxCalm.end)} />
      </Sequence>

      {/* --- Climax Jingo chant: fast cuts, snap zoom, emoji burst --- */}
      <Sequence from={SECTIONS.climaxJingo.start} durationInFrames={climaxJingoDuration}>
        <SafeAudio src="sfx/whoosh.mp3" />
        <SafeAudio src="sfx/explosion.mp3" />
        <ClimaxBeat text="JINGO JINGO JINGO, HUKUM PALING JAGO!" />
        <EmojiExplosion emojis={["⚖️", "🔥", "📜"]} />
      </Sequence>

      {/* Global overlays, on top of everything, spanning the whole video. */}
      <FilmGrain />
      <FrameBorder />
    </AbsoluteFill>
  );
};

const JitterText: React.FC<{ readonly text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const jitterX = Math.sin(frame * 3.1) * 4;
  const jitterY = Math.cos(frame * 2.7) * 3;

  return (
    <div style={{ transform: `translate(${jitterX}px, ${jitterY}px)` }}>
      <KineticWord text={text} enterAtFrame={0} variant="punch" fontSize={64} highlight highlightColor="#E5484D" />
    </div>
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
        <KineticWord
          text={text}
          enterAtFrame={0}
          variant="punch"
          fontSize={46}
          highlight
          highlightColor="#F5C542"
          style={{ whiteSpace: "normal", display: "block" }}
        />
      </div>
    </AbsoluteFill>
  );
};
