import { Tag } from "./StatusBadge";
import { Output } from "./ui";
import type { AssignmentDetail } from "../lib/api";
import { formatDateTime } from "../lib/format";

/** Enunciado tal como lo lee el estudiante. `now` decide si el plazo ya pasó. */
export default function ProblemPane({ assignment: a, now }: { assignment: AssignmentDetail; now: number }) {
  return (
    <article className="max-w-[68ch] space-y-6 text-sm leading-relaxed text-secondary">
      <div className="space-y-3">
        <h1 className="text-xl font-semibold tracking-tight break-words text-primary">{a.title}</h1>
        <div className="flex flex-wrap items-center gap-2">
          <Tag>Python</Tag>
          {a.dueDate === null ? (
            <Tag>Sin fecha límite</Tag>
          ) : Date.parse(a.dueDate) < now ? (
            <Tag tone="warn">Plazo vencido el {formatDateTime(a.dueDate)}</Tag>
          ) : (
            <Tag>Entrega hasta el {formatDateTime(a.dueDate)}</Tag>
          )}
        </div>
      </div>

      <p className="break-words whitespace-pre-wrap text-primary">
        {a.description || "Esta asignación no tiene enunciado."}
      </p>

      <section className="space-y-3">
        <h2 className="font-semibold text-primary">Ejemplos</h2>
        {a.testCases.map((c) => (
          <div key={c.name} className="space-y-2">
            <h3 className="break-words text-primary">{c.name}</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <Output label="Entrada" text={c.stdin} />
              <Output label="Salida esperada" text={c.expectedOutput} />
            </div>
          </div>
        ))}
        <p>Tu código también se prueba con casos que no se muestran. Cada caso tiene 5 segundos.</p>
      </section>

      <section className="space-y-3">
        <h2 className="font-semibold text-primary">Cómo se califica</h2>
        <p>
          La nota va de 0 a 5: las pruebas aportan el {a.testsWeight} % y la rúbrica el{" "}
          {100 - a.testsWeight} %.
        </p>
        <ul className="divide-y divide-line border-y border-line">
          {a.rubric.map((c) => (
            <li key={c.name} className="flex justify-between gap-4 py-2.5">
              <div className="min-w-0">
                <div className="break-words text-primary">{c.name}</div>
                {c.description && <p className="break-words whitespace-pre-wrap">{c.description}</p>}
              </div>
              <span className="shrink-0 font-mono text-xs leading-relaxed">
                {c.maxScore} {c.maxScore === 1 ? "punto" : "puntos"}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
