import type { ButtonHTMLAttributes, ReactNode } from "react";

const VARIANTS = {
  // Etiqueta oscura sobre el naranja por contraste (ver DESIGN.md).
  primary: "bg-accent text-[#09090b] hover:bg-accent-hover border border-transparent",
  secondary:
    "bg-transparent text-secondary border border-line hover:bg-surface2 hover:text-primary",
  ghost: "bg-transparent text-secondary border border-transparent hover:text-primary",
} as const;

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof VARIANTS;
  icon?: ReactNode;
};

export default function Button({
  variant = "secondary",
  icon,
  children,
  className = "",
  ...props
}: Props) {
  return (
    <button
      className={`inline-flex h-8 items-center gap-1.5 rounded px-3 text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50 ${VARIANTS[variant]} ${className}`}
      {...props}
    >
      {icon}
      {children}
    </button>
  );
}
