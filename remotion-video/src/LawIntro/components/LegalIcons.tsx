import React from "react";

/**
 * Minimal white line-art icons, matching the reference video's B-roll card
 * style (see the "Think" icon card: thin white stroke, rounded, no fill).
 * Pure inline SVG — no external icon asset/font dependency.
 */
const iconProps = (size: number) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "white",
  strokeWidth: 1.4,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
});

export const ScaleIcon: React.FC<{ readonly size?: number }> = ({ size = 64 }) => (
  <svg {...iconProps(size)}>
    <path d="M12 3v3M12 6l-6 3M12 6l6 3M6 9l-3 5.5a3 3 0 0 0 6 0L6 9zM18 9l-3 5.5a3 3 0 0 0 6 0L18 9z" />
    <path d="M9 21h6" />
    <path d="M12 6v15" />
  </svg>
);

export const GavelIcon: React.FC<{ readonly size?: number }> = ({ size = 64 }) => (
  <svg {...iconProps(size)}>
    <path d="M13 5l6 6" />
    <path d="M8.5 9.5l6-6 3 3-6 6z" />
    <path d="M2.5 15.5l6-6 3 3-6 6z" />
    <path d="M2 21h9" />
    <path d="M14.5 12.5L21 19" />
  </svg>
);

export const BookIcon: React.FC<{ readonly size?: number }> = ({ size = 64 }) => (
  <svg {...iconProps(size)}>
    <path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5v-17z" />
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
    <path d="M8 7h8M8 10.5h8" />
  </svg>
);

export const CopyrightIcon: React.FC<{ readonly size?: number }> = ({ size = 64 }) => (
  <svg {...iconProps(size)}>
    <circle cx="12" cy="12" r="9.5" />
    <path d="M14.8 9.6a3 3 0 1 0 0 4.8" />
  </svg>
);

export const TrademarkIcon: React.FC<{ readonly size?: number }> = ({ size = 64 }) => (
  <svg {...iconProps(size)}>
    <path d="M3 6h7M6.5 6v10" />
    <path d="M13 16V6l3.5 6L20 6v10" />
  </svg>
);

export const CourthouseIcon: React.FC<{ readonly size?: number }> = ({ size = 64 }) => (
  <svg {...iconProps(size)}>
    <path d="M3 21h18" />
    <path d="M4.5 21V10.5M8 21V10.5M12 21V10.5M16 21V10.5M19.5 21V10.5" />
    <path d="M2.5 10.5L12 4l9.5 6.5z" />
  </svg>
);

export const DocumentIcon: React.FC<{ readonly size?: number }> = ({ size = 64 }) => (
  <svg {...iconProps(size)}>
    <path d="M7 3h7l4 4v14H7z" />
    <path d="M14 3v4h4" />
    <path d="M10 12h6M10 15.5h6M10 8.5h3" />
  </svg>
);

export const ArrowDownIcon: React.FC<{ readonly size?: number }> = ({ size = 24 }) => (
  <svg {...iconProps(size)}>
    <path d="M12 4v15" />
    <path d="M6 13l6 6 6-6" />
  </svg>
);
