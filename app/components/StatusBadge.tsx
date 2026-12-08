import { STATUS_META, type Status } from "../lib/api";

const TONE = {
  run: "text-accent border-accent/40 bg-accent/10",
  ok: "text-ok border-ok/40 bg-ok/10",
  warn: "text-warn border-warn/40 bg-warn/10",
  err: "text-err border-err/40 bg-err/10",
} as const;

export default function StatusBadge({ status }: { status: Status }) {
  const meta = STATUS_META[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border px-2 py-0.5 font-mono text-xs ${TONE[meta.tone]}`}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {meta.label}
    </span>
  );
}
