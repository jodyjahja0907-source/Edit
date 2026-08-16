import React from "react";

/**
 * Reusable "expensive glass" wrapper: blurred translucent background,
 * thin semi-transparent border, soft drop shadow. Used for the ID card,
 * lower thirds, and any asset that needs a premium frame around it.
 */
export const GlassmorphismCard: React.FC<{
  readonly children: React.ReactNode;
  readonly goldAccent?: boolean;
  readonly style?: React.CSSProperties;
}> = ({ children, goldAccent = false, style }) => (
  <div
    style={{
      background: "rgba(255,255,255,0.07)",
      backdropFilter: "blur(18px)",
      WebkitBackdropFilter: "blur(18px)",
      border: `1.5px solid ${goldAccent ? "rgba(245,197,66,0.6)" : "rgba(255,255,255,0.32)"}`,
      borderRadius: 24,
      boxShadow: "0 24px 60px rgba(0,0,0,0.5)",
      padding: 22,
      ...style,
    }}
  >
    {children}
  </div>
);
