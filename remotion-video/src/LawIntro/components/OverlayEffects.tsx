import React from "react";
import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";

/**
 * Slow-moving, out-of-focus dust motes for a cinematic, "expensive"
 * atmosphere. Positions/speeds are deterministic (seeded via `random()`
 * on the particle index) so the render is identical every time.
 */
export const DustParticles: React.FC<{ readonly count?: number }> = ({ count = 36 }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: count }).map((_, i) => {
        const seed = `dust-${i}`;
        const baseX = random(`${seed}-x`) * width;
        const baseY = random(`${seed}-y`) * height;
        const speed = 0.12 + random(`${seed}-s`) * 0.28;
        const size = 2 + random(`${seed}-sz`) * 5;
        const driftX = Math.sin((frame * speed + i * 37) / 60) * 46;
        const fall = (frame * speed * 1.6 + i * 53) % (height + 120);
        const y = (baseY + fall) % (height + 120) - 60;

        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: baseX + driftX,
              top: y,
              width: size,
              height: size,
              borderRadius: "50%",
              background: "white",
              opacity: 0.12 + random(`${seed}-o`) * 0.22,
              filter: "blur(1.5px)",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/**
 * Very slowly drifting dark mesh gradient, sitting behind the main video
 * layer — visible wherever the video doesn't fully cover the frame (e.g.
 * during the PiP beat) instead of flat black.
 */
export const MeshGradientBackground: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 60;
  const x1 = 50 + Math.sin(t * 0.05) * 24;
  const y1 = 45 + Math.cos(t * 0.04) * 22;
  const x2 = 55 + Math.cos(t * 0.035) * 30;
  const y2 = 60 + Math.sin(t * 0.06) * 26;

  return (
    <AbsoluteFill
      style={{
        background: `
          radial-gradient(circle at ${x1}% ${y1}%, #3d3014 0%, transparent 48%),
          radial-gradient(circle at ${x2}% ${y2}%, #1a1a1a 0%, transparent 58%),
          #0a0a0a
        `,
      }}
    />
  );
};

/**
 * A "whip pan" style hit used at section boundaries instead of a hard
 * cut: an extreme, brief scale spike combined with directional motion
 * blur (simulated via multiple offset blurred copies) and a white flash
 * peak. Centered on `frame === durationInFrames / 2`, i.e. render this
 * spanning e.g. 12 frames straddling the cut point.
 */
export const WhipPanTransition: React.FC<{
  readonly durationInFrames?: number;
  readonly direction?: "left" | "right";
}> = ({ durationInFrames = 14, direction = "left" }) => {
  const frame = useCurrentFrame();
  if (frame < 0 || frame > durationInFrames) {
    return null;
  }

  const progress = frame / durationInFrames;
  const intensity = interpolate(progress, [0, 0.4, 0.6, 1], [0, 1, 1, 0], {
    easing: Easing.inOut(Easing.quad),
  });
  const sign = direction === "left" ? -1 : 1;
  const blurPx = intensity * 26;
  const shift = sign * intensity * 90;

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {[0.3, 0.6, 1].map((f, i) => (
        <AbsoluteFill
          key={i}
          style={{
            backgroundColor: "white",
            opacity: intensity * 0.18 * f,
            transform: `translateX(${shift * f}px) scaleX(${1 + intensity * 0.25})`,
            filter: `blur(${blurPx}px)`,
          }}
        />
      ))}
      <AbsoluteFill style={{ backgroundColor: "white", opacity: Math.max(0, intensity - 0.75) * 1.2 }} />
    </AbsoluteFill>
  );
};
