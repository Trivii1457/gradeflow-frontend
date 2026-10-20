"use client";
import { useRef } from "react";
import { ResetIcon } from "./icons";

// shortcut: textarea con gutter de líneas, sin resaltado de sintaxis (evita una
// dependencia pesada en Fase 1). Subir a CodeMirror/Monaco si se necesita highlight.
export default function CodeEditor({
  value,
  onChange,
  onReset,
}: {
  value: string;
  onChange: (v: string) => void;
  onReset: () => void;
}) {
  const ta = useRef<HTMLTextAreaElement>(null);
  const gutter = useRef<HTMLDivElement>(null);
  const lines = value.split("\n").length;

  return (
    <div className="flex h-full flex-col bg-surface">
      <div className="flex h-9 shrink-0 items-center justify-between border-b border-line px-3">
        <span className="rounded bg-surface2 px-2 py-0.5 font-mono text-xs text-secondary">
          Python
        </span>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-xs text-secondary transition-colors hover:text-primary"
        >
          <ResetIcon width={13} height={13} />
          Reiniciar
        </button>
      </div>
      <div className="flex min-h-0 flex-1 overflow-hidden font-mono text-[13px] leading-[1.6]">
        <div
          ref={gutter}
          aria-hidden
          className="shrink-0 select-none overflow-hidden py-3 pr-3 pl-4 text-right text-[#52525b]"
        >
          {Array.from({ length: lines }, (_, i) => (
            <div key={i}>{i + 1}</div>
          ))}
        </div>
        <textarea
          ref={ta}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onScroll={() => {
            if (gutter.current && ta.current) gutter.current.scrollTop = ta.current.scrollTop;
          }}
          wrap="off"
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          placeholder="# Escribe tu solución en Python…"
          className="min-w-0 flex-1 resize-none bg-transparent py-3 pr-3 text-primary outline-none placeholder:text-secondary"
        />
      </div>
    </div>
  );
}
