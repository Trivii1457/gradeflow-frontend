import type { ReactNode } from "react";
import type { Status } from "../lib/api";

// Rojo solo para fallos del sistema; lo que depende del estudiante va en ámbar (DESIGN.md).
const TONE = {
  run: "text-accent border-accent/40 bg-accent/10",
  ok: "text-ok border-ok/40 bg-ok/10",
  warn: "text-warn border-warn/40 bg-warn/10",
  err: "text-err border-err/40 bg-err/10",
  neutral: "text-secondary border-line bg-surface2",
} as const;

export type Tone = keyof typeof TONE;

export function Tag({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded border px-2 py-0.5 font-mono text-xs whitespace-nowrap ${TONE[tone]}`}
    >
      {children}
    </span>
  );
}

const STATUS: Record<Status, { label: string; tone: Tone }> = {
  QUEUED: { label: "En cola", tone: "run" },
  RUNNING: { label: "Evaluando", tone: "run" },
  RETRYING: { label: "Reintentando", tone: "warn" },
  GRADED: { label: "Evaluada", tone: "ok" },
  FAILED: { label: "La evaluación falló", tone: "err" },
};

export default function StatusBadge({ status }: { status: Status }) {
  const { label, tone } = STATUS[status];
  return (
    <Tag tone={tone}>
      <span className="size-1.5 rounded-full bg-current" />
      {label}
    </Tag>
  );
}
