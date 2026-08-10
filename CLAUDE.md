# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

The repo root is a thin wrapper; the actual project lives in [`remotion-video/`](./remotion-video).
It's a Remotion video project scaffolded from the `create-video` TikTok-style captioning
template. It renders a video (`remotion-video/public/sample-video.mp4` by default) with
animated, TikTok-style burned-in captions, generated via Whisper.cpp transcription.

All commands below are run from inside `remotion-video/`, not the repo root.

## Commands

- `npm i` — install dependencies
- `npm run dev` — start the Remotion Studio preview (`remotion studio`)
- `npm run build` — bundle the project (`remotion bundle`)
- `npx remotion render` — render the `CaptionedVideo` composition to a video file
- `npm run lint` — run eslint on `src` and `tsc` for type checking (no separate test suite exists)
- `npm run upgrade` — upgrade the Remotion packages to the latest version
- `npm run create-subtitles` / `node sub.mjs` — transcribe videos in `public/` into caption
  JSON files using Whisper.cpp (see below)

There is no unit test suite; correctness is verified via `npm run lint` (eslint + `tsc`) and by
rendering/previewing the composition.

## Architecture

All paths below are relative to `remotion-video/`.

- `src/index.ts` — entry point, calls `registerRoot(RemotionRoot)`. This is the file passed to
  `npx remotion render`.
- `src/Root.tsx` — defines the `<Composition>` registry (the sidebar in Remotion Studio). Only
  one composition is registered: `CaptionedVideo`, a 1080x1920 (portrait) video with
  `src={staticFile("sample-video.mp4")}` as its default prop and `captionedVideoSchema` (a Zod
  schema) validating its props.
- `src/CaptionedVideo/index.tsx` — the core composition component:
  - `calculateCaptionedVideoMetadata` is a Remotion `CalculateMetadataFunction` that probes the
    source video with `getVideoMetadata` to derive `fps`/`durationInFrames` dynamically, so the
    composition's duration always matches the actual video file.
  - At render time it looks for a caption JSON file alongside the video (same path, extension
    swapped to `.json`) via `getStaticFiles()`/`watchStaticFile`. If absent, it renders
    `<NoCaptionFile />` instead of captions.
  - Captions are grouped into "pages" with `createTikTokStyleCaptions` (from
    `@remotion/captions`), controlled by `SWITCH_CAPTIONS_EVERY_MS` (how many words/how much
    time is shown per caption page — lower = word-by-word, higher = more text at once).
  - Each caption page is rendered as a timed `<Sequence>` wrapping `<SubtitlePage>`.
  - `<OffthreadVideo>` renders the underlying video; `loadFont`/`../load-font.ts` loads the
    caption font ("The Bold Font", bundled under `public/`) via `@remotion/media-utils` +
    `@remotion/google-fonts`-style loading.
- `src/CaptionedVideo/SubtitlePage.tsx` — renders one page's caption text/animation.
- `src/CaptionedVideo/NoCaptionFile.tsx` — fallback UI shown when no matching `.json` caption
  file exists for a video.
- `sub.mjs` — a standalone Node script (not part of the Remotion render pipeline) that installs
  Whisper.cpp and transcribes video(s) under `public/` into the caption `.json` files that
  `CaptionedVideo` reads. Run with no args to caption everything in `public/`, or pass a
  specific file/folder path. Whisper model/version/language are configured in
  `whisper-config.mjs` (defaults to the `medium.en` model, English).
- `remotion.config.ts` — global Remotion CLI/bundler config: enables the Rspack bundler, JPEG
  frame image format, output overwrite, and Tailwind v4 (`@remotion/tailwind-v4`) support.

## Working with videos and captions

- To caption a new video: drop it into `remotion-video/public/`, run
  `node sub.mjs <path-to-file>` (or with no args to caption everything), then update the
  composition's `src` default prop (or pass a different `src` prop when rendering) to point at
  it.
- Whisper.cpp and its model files are downloaded on first use of `sub.mjs`/`npm run
  create-subtitles` (the `medium.en` model is ~1.5GB) — this is a one-time, potentially slow
  step. `whisper.cpp` and rendered `out/` videos are gitignored (via
  `remotion-video/.gitignore`); imported source videos under `public/` are not.
- Non-English audio requires changing `WHISPER_MODEL` in `whisper-config.mjs` to a variant
  without the `.en` suffix, and setting `WHISPER_LANG` accordingly.
