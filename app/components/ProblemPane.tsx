"use client";
import { useState } from "react";
import { STATUS_META, type Status } from "../lib/api";

const TABS = [
  { id: "enunciado", label: "Enunciado" },
  { id: "estados", label: "Estados" },
] as const;

const DOT: Record<Status, string> = {
  QUEUED: "bg-accent",
  RUNNING: "bg-accent",
  COMPILED: "bg-ok",
  COMPILE_ERROR: "bg-warn",
  FAILED: "bg-err",
};

const STATE_DESC: Record<Status, string> = {
  QUEUED: "En cola, aún no procesada.",
  RUNNING: "El servidor está compilando tu código.",
  COMPILED: "Compiló y ejecutó correctamente.",
  COMPILE_ERROR: "Tu código tiene un error de sintaxis; revisa la salida.",
  FAILED: "Fallo del sistema o tiempo agotado; no es culpa de tu código.",
};

export default function ProblemPane() {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("enunciado");

  return (
    <div className="flex h-full flex-col bg-surface">
      <div className="flex h-9 shrink-0 items-end gap-4 border-b border-line px-4">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`-mb-px border-b-2 pb-2 text-sm transition-colors ${
              tab === t.id
                ? "border-accent text-primary"
                : "border-transparent text-secondary hover:text-primary"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="min-h-0 flex-1 overflow-auto px-5 py-5">
        {tab === "enunciado" ? (
          <article className="max-w-[68ch] space-y-4 text-sm leading-relaxed text-secondary">
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-semibold tracking-tight text-primary">
                Asignación demo
              </h1>
              <span className="rounded bg-surface2 px-2 py-0.5 font-mono text-xs text-secondary">
                Python
              </span>
            </div>
            <p>
              Escribe un programa en Python y envíalo. GradeFlow lo compila y ejecuta en el
              servidor de forma asíncrona, y te muestra el resultado en la consola.
            </p>
            <div>
              <h2 className="mb-1.5 text-xs font-semibold tracking-wide text-primary uppercase">
                Ejemplo
              </h2>
              <pre className="overflow-auto rounded border border-line bg-surface2 px-3 py-2 font-mono text-[13px] text-primary">
                {`print("Hola GradeFlow")`}
              </pre>
            </div>
            <div>
              <h2 className="mb-1.5 text-xs font-semibold tracking-wide text-primary uppercase">
                Restricciones
              </h2>
              <ul className="space-y-1">
                <li className="border-l border-line pl-3">Solo Python en esta fase.</li>
                <li className="border-l border-line pl-3">
                  El código se envía como texto, máximo 1 MB.
                </li>
                <li className="border-l border-line pl-3">
                  Sin entrada estándar (stdin) en esta fase.
                </li>
              </ul>
            </div>
          </article>
        ) : (
          <ul className="space-y-3 text-sm">
            {(Object.keys(STATUS_META) as Status[]).map((s) => (
              <li key={s} className="flex gap-3">
                <span className={`mt-1.5 size-2 shrink-0 rounded-full ${DOT[s]}`} />
                <div>
                  <div className="font-mono text-xs text-primary">{STATUS_META[s].label}</div>
                  <p className="text-secondary">{STATE_DESC[s]}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
