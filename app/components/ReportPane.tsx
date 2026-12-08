import { CheckIcon, CrossIcon } from "./icons";
import { Output } from "./ui";
import type { Report, ReportCase } from "../lib/api";
import { formatScore } from "../lib/format";

function Verdict({ passed }: { passed: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1.5 ${passed ? "text-ok" : "text-warn"}`}>
      {passed ? <CheckIcon /> : <CrossIcon />}
      {passed ? "Pasó" : "Falló"}
    </span>
  );
}

function whyFailed(c: ReportCase): string | null {
  if (c.passed) return null;
  if (c.timedOut) return "El programa superó los 5 segundos. ¿Hay un bucle que no termina?";
  if (c.exitCode) return `El programa terminó con un error (código de salida ${c.exitCode}).`;
  return "La salida no coincide con la esperada.";
}

function Case({ c, open }: { c: ReportCase; open: boolean }) {
  // El estudiante solo sabe si un caso oculto pasó: los demás campos no vienen.
  if (c.stdout === undefined) {
    return (
      <li className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
        <span className="min-w-0 break-words text-secondary">
          Caso oculto: <span className="text-primary">{c.name}</span>
        </span>
        <Verdict passed={c.passed} />
      </li>
    );
  }
  const reason = whyFailed(c);
  return (
    <li>
      <details open={open}>
        <summary className="flex cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-surface2 focus-visible:outline-offset-[-2px]">
          <span className="min-w-0 break-words text-primary">
            {c.name}
            {c.hidden && <span className="text-secondary"> (oculto para el estudiante)</span>}
          </span>
          <Verdict passed={c.passed} />
        </summary>
        <div className="space-y-3 border-t border-line px-4 py-3">
          {reason && <p className="text-sm text-primary">{reason}</p>}
          <Output label="Entrada" text={c.stdin ?? ""} />
          <div className="grid gap-3 sm:grid-cols-2">
            <Output label="Salida esperada" text={c.expectedOutput ?? ""} />
            <Output label="Salida obtenida" text={c.stdout} />
          </div>
          {c.stderr && <Output label="Errores del programa" text={c.stderr} tone="text-warn" />}
          <p className="text-xs text-secondary">Tardó {c.durationMs} ms.</p>
        </div>
      </details>
    </li>
  );
}

function Bar({ value, max }: { value: number; max: number }) {
  return (
    <div aria-hidden className="h-1 bg-surface2">
      <div className="h-full bg-primary" style={{ width: `${max ? (value / max) * 100 : 0}%` }} />
    </div>
  );
}

// Suma de decimales sin arrastrar el ruido binario (2.5 + 1.1).
const sum = (ns: number[]) => Number(ns.reduce((a, b) => a + b, 0).toFixed(2));

export default function ReportPane({ report }: { report: Report }) {
  const { tests, rubric } = report;
  const score = sum(rubric.map((r) => r.score));
  const max = sum(rubric.map((r) => r.max));
  const firstFailed = tests.cases.findIndex((c) => !c.passed && c.stdout !== undefined);

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <p className="font-mono text-primary">
          <span className="text-5xl font-semibold tracking-tight">{formatScore(report.finalScore)}</span>
          <span className="text-xl text-secondary"> / 5</span>
        </p>
        <dl className="grid grid-cols-2 gap-4 text-sm">
          <div className="space-y-2">
            <dt className="text-secondary">Pruebas</dt>
            <dd className="text-primary">
              {tests.passed} de {tests.total}
            </dd>
            <dd>
              <Bar value={tests.passed} max={tests.total} />
            </dd>
          </div>
          <div className="space-y-2">
            <dt className="text-secondary">Rúbrica</dt>
            <dd className="text-primary">
              {score} de {max}
            </dd>
            <dd>
              <Bar value={score} max={max} />
            </dd>
          </div>
        </dl>
      </div>

      <section>
        <h2 className="mb-3 text-sm font-semibold text-primary">Casos de prueba</h2>
        <ul className="divide-y divide-line rounded border border-line">
          {tests.cases.map((c, i) => (
            <Case key={i} c={c} open={i === firstFailed} />
          ))}
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold text-primary">Rúbrica</h2>
        <ul className="space-y-4">
          {rubric.map((r, i) => (
            <li key={i} className="space-y-1.5 text-sm">
              <div className="flex justify-between gap-3 text-primary">
                <span className="min-w-0 break-words">{r.criterion}</span>
                <span className="shrink-0 font-mono">
                  {r.score} / {r.max}
                </span>
              </div>
              <Bar value={r.score} max={r.max} />
              <p className="break-words whitespace-pre-wrap text-secondary">{r.comment}</p>
            </li>
          ))}
        </ul>
        <p className="mt-6 text-xs text-secondary">
          Una IA ({report.model}) revisó la rúbrica y escribió las observaciones del código.
        </p>
      </section>
    </div>
  );
}
