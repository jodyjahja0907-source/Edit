import React from "react";
import { Img, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

/**
 * Wraps an image (or arbitrary content) in a true CSS 3D transform: it
 * flies in from behind the camera (translateZ + rotateY sweep from 90deg)
 * via spring, settles into a resting tilt, then keeps a slow continuous
 * float/rotation so it never looks static — per the "float and tilt into
 * the screen" brief.
 */
export const Floating3DAsset: React.FC<{
  readonly src?: string;
  readonly children?: React.ReactNode;
  readonly enterAtFrame?: number;
  readonly width?: number;
  readonly restTiltX?: number;
  readonly restTiltY?: number;
  readonly enterDurationInFrames?: number;
  readonly style?: React.CSSProperties;
}> = ({
  src,
  children,
  enterAtFrame = 0,
  width = 320,
  restTiltX = 6,
  restTiltY = -10,
  enterDurationInFrames = 26,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = frame - enterAtFrame;

  const enter = spring({
    frame: local,
    fps,
    config: { damping: 14, stiffness: 110, mass: 0.9 },
    durationInFrames: enterDurationInFrames,
  });

  const rotateY = interpolate(enter, [0, 1], [95, restTiltY], { extrapolateLeft: "clamp" });
  const rotateX = interpolate(enter, [0, 1], [26, restTiltX], { extrapolateLeft: "clamp" });
  const translateZ = interpolate(enter, [0, 1], [-460, 0], { extrapolateLeft: "clamp" });
  const opacity = interpolate(local, [0, 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Gentle perpetual float/parallax once settled, so it never looks frozen.
  const floatY = Math.sin(frame / 26) * 7;
  const floatRotY = Math.sin(frame / 42) * 3;
  const floatRotX = Math.cos(frame / 55) * 2;

  return (
    <div
      style={{
        opacity: local < 0 ? 0 : opacity,
        width,
        perspective: 1200,
        ...style,
      }}
    >
      <div
        style={{
          transform: `translateZ(${translateZ}px) translateY(${floatY}px) rotateX(${rotateX + floatRotX}deg) rotateY(${rotateY + floatRotY}deg)`,
          transformStyle: "preserve-3d",
          filter: "drop-shadow(0 22px 34px rgba(0,0,0,0.55))",
        }}
      >
        {src ? (
          <Img src={src} style={{ width: "100%", display: "block", borderRadius: 16 }} />
        ) : (
          children
        )}
      </div>
    </div>
  );
};
