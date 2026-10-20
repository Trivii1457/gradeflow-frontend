import type { ReactNode } from "react";
import Link from "next/link";
import { LogoMark } from "./icons";

export default function Header({
  center,
  right,
}: {
  center?: ReactNode;
  right?: ReactNode;
}) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-4 border-b border-line bg-base px-4">
      <Link href="/" className="flex shrink-0 items-center gap-2">
        <LogoMark />
        <span className="font-mono text-sm font-semibold tracking-tight text-primary">
          grade<span className="text-accent">flow</span>
        </span>
      </Link>
      <div className="min-w-0 flex-1 truncate text-center font-mono text-xs text-secondary">
        {center}
      </div>
      <div className="flex shrink-0 items-center gap-2">{right}</div>
    </header>
  );
}
