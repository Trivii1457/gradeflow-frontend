"use client";
import { useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";

const MIN = 25;
const MAX = 65;
const clamp = (n: number) => Math.min(MAX, Math.max(MIN, n));

// Dos paneles con divisor arrastrable (o flechas del teclado). En pantallas estrechas se
// apilan. El divisor se mimetiza con el fondo y vira a acento al usarlo (DESIGN.md).
export default function Split({ initial = 40, a, b }: { initial?: number; a: ReactNode; b: ReactNode }) {
  const [frac, setFrac] = useState(initial);
  const ref = useRef<HTMLDivElement>(null);

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const r = ref.current!.getBoundingClientRect();
    setFrac(clamp(((e.clientX - r.left) / r.width) * 100));
  }
  function onKeyDown(e: KeyboardEvent) {
    const step = e.key === "ArrowRight" ? 2 : e.key === "ArrowLeft" ? -2 : 0;
    if (!step) return;
    e.preventDefault();
    setFrac((f) => clamp(f + step));
  }

  return (
    <div
      ref={ref}
      style={{ "--frac": `${frac}%` } as CSSProperties}
      className="flex flex-col md:h-full md:flex-row"
    >
      <div className="min-w-0 md:basis-(--frac) md:overflow-hidden">{a}</div>
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Ancho de los paneles"
        aria-valuenow={Math.round(frac)}
        aria-valuemin={MIN}
        aria-valuemax={MAX}
        tabIndex={0}
        onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
        onPointerMove={onPointerMove}
        onKeyDown={onKeyDown}
        className="hidden w-1.5 shrink-0 cursor-col-resize touch-none bg-base transition-colors select-none hover:bg-accent focus-visible:bg-accent active:bg-accent md:block"
      />
      <div className="min-w-0 border-t border-line md:flex-1 md:overflow-hidden md:border-t-0">{b}</div>
    </div>
  );
}
