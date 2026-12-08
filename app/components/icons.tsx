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
  "aria-hidden": true,
};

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

export const PlusIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...stroke} {...p}>
    <path d="M8 3.5v9M3.5 8h9" />
  </svg>
);

export const TrashIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...stroke} {...p}>
    <path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.5 8.5h6l.5-8.5" />
  </svg>
);

export const UploadIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...stroke} {...p}>
    <path d="M8 10.5V3M5 6l3-3 3 3M3 10.5V13h10v-2.5" />
  </svg>
);

export const LogoutIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...stroke} {...p}>
    <path d="M6.5 3H3v10h3.5M7 8h6M10.5 5.5 13 8l-2.5 2.5" />
  </svg>
);

export const CheckIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...stroke} {...p}>
    <path d="m3.5 8.5 3 3 6-7" />
  </svg>
);

export const CrossIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...stroke} {...p}>
    <path d="m4 4 8 8M12 4l-8 8" />
  </svg>
);

// Marca: dos chevrons "de flujo" en acento.
export const LogoMark = (p: SVGProps<SVGSVGElement>) => (
  <svg {...stroke} className="text-accent" {...p}>
    <path d="M3 3.5 6.5 8 3 12.5M8 3.5 11.5 8 8 12.5" />
  </svg>
);
