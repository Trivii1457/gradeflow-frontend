"use client";
import { useRef, useState, type ReactNode } from "react";

// Panel divisible por arrastre. El resizer se mimetiza con el fondo y vira a acento
// al hover/drag (feedback tecnológico, ver DESIGN.md).
export default function Split({
  dir,
  initial = 50,
  min = 20,
  max = 80,
  a,
  b,
}: {
  dir: "x" | "y";
  initial?: number;
  min?: number;
  max?: number;
  a: ReactNode;
  b: ReactNode;
}) {
  const [frac, setFrac] = useState(initial);
  const ref = useRef<HTMLDivElement>(null);
  const horizontal = dir === "x";

  function onPointerDown(e: React.PointerEvent) {
    e.preventDefault();
    const el = ref.current!;
    const move = (ev: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const p = horizontal ? (ev.clientX - r.left) / r.width : (ev.clientY - r.top) / r.height;
      setFrac(Math.min(max, Math.max(min, p * 100)));
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
    document.body.style.cursor = horizontal ? "col-resize" : "row-resize";
    document.body.style.userSelect = "none";
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  }

  return (
    <div
      ref={ref}
      className={`flex h-full w-full min-h-0 min-w-0 ${horizontal ? "flex-row" : "flex-col"}`}
    >
      <div className="min-h-0 min-w-0 overflow-hidden" style={{ flexBasis: `${frac}%` }}>
        {a}
      </div>
      <div
        role="separator"
        aria-orientation={horizontal ? "vertical" : "horizontal"}
        onPointerDown={onPointerDown}
        className={`shrink-0 bg-base transition-colors hover:bg-accent active:bg-accent ${
          horizontal ? "w-1.5 cursor-col-resize" : "h-1.5 cursor-row-resize"
        }`}
      />
      <div className="min-h-0 min-w-0 flex-1 overflow-hidden">{b}</div>
    </div>
  );
}
