import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

/**
 * Splits the frame into a top half (B-roll / role-model reference) and a
 * bottom half (main talking-head video, shrunk down), per the brief's
 * "role model" beat. The main video slides/shrinks in rather than
 * snapping to the split layout.
 */
export const PictureInPicture: React.FC<{
  readonly top: React.ReactNode;
  readonly bottom: React.ReactNode;
}> = ({ top, bottom }) => {
  const frame = useCurrentFrame();
  const { fps, height } = useVideoConfig();

  const enter = spring({
    frame,
    fps,
    config: { damping: 18, stiffness: 120, mass: 0.8 },
    durationInFrames: 22,
  });
  const splitY = interpolate(enter, [0, 1], [height, height / 2]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: splitY, overflow: "hidden" }}>
        {top}
      </div>
      <div style={{ position: "absolute", top: splitY, left: 0, right: 0, bottom: 0, overflow: "hidden" }}>
        {bottom}
      </div>
      <div
        style={{
          position: "absolute",
          top: splitY - 2,
          left: 0,
          right: 0,
          height: 4,
          backgroundColor: "white",
        }}
      />
    </AbsoluteFill>
  );
};
