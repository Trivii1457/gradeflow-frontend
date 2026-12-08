import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from "react";
import Link from "next/link";

const VARIANTS = {
  // Etiqueta oscura sobre el naranja por contraste (ver DESIGN.md).
  primary: "bg-accent text-[#09090b] hover:bg-accent-hover border border-transparent",
  secondary:
    "bg-transparent text-secondary border border-line hover:bg-surface2 hover:text-primary",
  ghost: "bg-transparent text-secondary border border-transparent hover:text-primary",
} as const;

type Look = { variant?: keyof typeof VARIANTS; icon?: ReactNode };

const look = (variant: keyof typeof VARIANTS, className: string) =>
  `inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded px-3 text-sm font-medium whitespace-nowrap transition-colors disabled:pointer-events-none disabled:opacity-50 ${VARIANTS[variant]} ${className}`;

export default function Button({
  variant = "secondary",
  icon,
  children,
  className = "",
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & Look) {
  return (
    <button type={type} className={look(variant, className)} {...props}>
      {icon}
      {children}
    </button>
  );
}

export function ButtonLink({
  variant = "secondary",
  icon,
  children,
  className = "",
  ...props
}: ComponentProps<typeof Link> & Look) {
  return (
    <Link className={look(variant, className)} {...props}>
      {icon}
      {children}
    </Link>
  );
}
