import React from "react";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

export type ZoomKeyframe =
  | {
      // Punches to `scale` almost instantly, holds, then eases back down —
      // for hard emphasis on a single word/beat ("snap zoom").
      type: "snap";
      frame: number;
      scale: number;
      durationInFrames?: number;
      /** Fraction of durationInFrames spent on the punch-in. Rest is hold + release. */
      attackFraction?: number;
    }
  | {
      // Gradual scale ramp across a frame range — for "building tension" push-ins.
      type: "push";
      fromFrame: number;
      toFrame: number;
      fromScale: number;
      toScale: number;
    };

const DEFAULT_SNAP_DURATION = 24;
const DEFAULT_ATTACK_FRACTION = 0.2;

/**
 * Drives the camera scale for a whole Sequence from a declarative list of
 * keyframes. Push-ins interpolate linearly across their range. Snap zooms
 * layer an attack -> hold -> release envelope on top of whatever push-in
 * baseline is active, so a snap always reads as a "hit" rather than a
 * permanent zoom.
 */
export const getZoomScale = (
  frame: number,
  fps: number,
  keyframes: ZoomKeyframe[],
): number => {
  // Baseline: the most recent push-in keyframe active at this frame (or 1).
  let baseline = 1;
  for (const kf of keyframes) {
    if (kf.type !== "push") continue;
    if (frame < kf.fromFrame) continue;
    const clampedFrame = Math.min(frame, kf.toFrame);
    baseline = interpolate(
      clampedFrame,
      [kf.fromFrame, kf.toFrame],
      [kf.fromScale, kf.toScale],
      { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
    );
  }

  // Overlay: any snap zooms active at this frame contribute an offset on
  // top of the baseline, via an attack -> hold -> release envelope.
  let snapOffset = 0;
  for (const kf of keyframes) {
    if (kf.type !== "snap") continue;
    const duration = kf.durationInFrames ?? DEFAULT_SNAP_DURATION;
    const localFrame = frame - kf.frame;
    if (localFrame < 0 || localFrame > duration) continue;

    const attackFrames = Math.max(
      2,
      Math.round(duration * (kf.attackFraction ?? DEFAULT_ATTACK_FRACTION)),
    );
    const releaseStart = attackFrames + Math.round(duration * 0.15);

    const peak = kf.scale - baseline;
    let envelope: number;

    if (localFrame <= attackFrames) {
      // Punch in fast with a spring for a bit of snap/overshoot energy.
      envelope = spring({
        frame: localFrame,
        fps,
        config: { damping: 10, stiffness: 260, mass: 0.4 },
        durationInFrames: attackFrames,
      });
    } else if (localFrame <= releaseStart) {
      // Hold at peak.
      envelope = 1;
    } else {
      // Ease back down to baseline.
      envelope = interpolate(
        localFrame,
        [releaseStart, duration],
        [1, 0],
        { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) },
      );
    }

    snapOffset += peak * envelope;
  }

  return baseline + snapOffset;
};

export const SnapZoomContainer: React.FC<{
  readonly keyframes: ZoomKeyframe[];
  readonly children: React.ReactNode;
  readonly style?: React.CSSProperties;
}> = ({ keyframes, children, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scale = getZoomScale(frame, fps, keyframes);

  return (
    <AbsoluteFill
      style={{
        overflow: "hidden",
        ...style,
      }}
    >
      <AbsoluteFill
        style={{
          transform: `scale(${scale})`,
          transformOrigin: "50% 50%",
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
