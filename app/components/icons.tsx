// Iconos dibujados a mano, trazo 1.5, currentColor. Sin emoji ni glyphs.
import type { SVGProps } from "react";

const stroke = {
  width: 16,
  height: 16,
  viewBox: "0 0 16 16",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export const PlayIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...stroke} {...p}>
    <path d="M5 3.5v9l7.5-4.5L5 3.5Z" fill="currentColor" stroke="none" />
  </svg>
);

export const SendIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...stroke} {...p}>
    <path d="M3 8h8.5M8 4.5 11.5 8 8 11.5" />
  </svg>
);

export const ResetIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...stroke} {...p}>
    <path d="M12.5 8a4.5 4.5 0 1 1-1.4-3.3M12.6 2.2v2.8H9.8" />
  </svg>
);

export const CopyIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...stroke} {...p}>
    <rect x="5.5" y="5.5" width="7" height="7" rx="1.2" />
    <path d="M10.3 5.5V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v5.3a1 1 0 0 0 1 1h1.5" />
  </svg>
);

export const ListIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...stroke} {...p}>
    <path d="M5.5 4.5h7M5.5 8h7M5.5 11.5h7M3 4.5h.01M3 8h.01M3 11.5h.01" />
  </svg>
);

export const BackIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...stroke} {...p}>
    <path d="M13 8H4.5M8 4.5 4.5 8 8 11.5" />
  </svg>
);

// Marca: dos chevrons "de flujo" en acento.
export const LogoMark = (p: SVGProps<SVGSVGElement>) => (
  <svg {...stroke} className="text-accent" {...p}>
    <path d="M3 3.5 6.5 8 3 12.5M8 3.5 11.5 8 8 12.5" />
  </svg>
);
