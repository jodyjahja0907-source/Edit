import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

/**
 * Covers the top half of the frame with B-roll / role-model reference
 * content and draws the divider line, per the brief's "role model" beat.
 * Deliberately transparent everywhere else — the bottom half is left to
 * show the main talking-head video, which is shrunk into that space by
 * PipShrink at the composition level (a single persistent video layer,
 * not a second instance), so this component must not paint an opaque
 * background over it.
 */
export const PictureInPicture: React.FC<{
  readonly top: React.ReactNode;
}> = ({ top }) => {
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
    <>
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: splitY, overflow: "hidden" }}>
        {top}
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
    </>
  );
};
