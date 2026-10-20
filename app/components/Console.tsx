"use client";
import { useState } from "react";
import StatusBadge from "./StatusBadge";
import { FINAL, STATUS_META, type Status, type SubmissionView } from "../lib/api";

const HINT: Record<Status, string> = {
  QUEUED: "Tu entrega está en cola.",
  RUNNING: "El servidor está compilando tu código.",
  COMPILED: "Tu código compiló y se ejecutó correctamente.",
  COMPILE_ERROR: "Tu código tiene un error de sintaxis. Revisa la pestaña Salida.",
  FAILED: "Fallo del sistema o tiempo agotado. No es culpa de tu código; inténtalo de nuevo.",
};

export default function Console({
  view,
  error,
  busy,
}: {
  view: SubmissionView | null;
  error: string | null;
  busy: boolean;
}) {
  const [tab, setTab] = useState<"result" | "output">("result");
  const final = view && FINAL.includes(view.status) ? view : null;

  return (
    <div className="flex h-full flex-col bg-base">
      <div className="flex h-9 shrink-0 items-center gap-1 border-b border-line px-2">
        {(["result", "output"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${
              tab === t ? "bg-surface2 text-primary" : "text-secondary hover:text-primary"
            }`}
          >
            {t === "result" ? "Resultado" : "Salida"}
          </button>
        ))}
      </div>

      <div className="min-h-0 flex-1 overflow-auto p-4 font-mono text-[13px] leading-relaxed">
        {error ? (
          <div className="text-err">
            <div className="font-semibold">No se pudo procesar la entrega</div>
            <div className="mt-1 text-secondary">{error}</div>
          </div>
        ) : !final ? (
          busy ? (
            <div className="flex items-center gap-2 text-accent">
              <span className="size-2 animate-pulse rounded-full bg-accent" />
              {(view && STATUS_META[view.status].label) || "En cola"}…
            </div>
          ) : (
            <p className="text-secondary">
              Escribe tu código y pulsa Ejecutar o Enviar para ver el resultado.
            </p>
          )
        ) : tab === "result" ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <StatusBadge status={final.status} />
              {final.result && (
                <>
                  <span className="text-secondary">
                    código de salida <span className="text-primary">{final.result.exitCode}</span>
                  </span>
                  <span className="text-secondary">{final.result.durationMilliseconds} ms</span>
                </>
              )}
            </div>
            <p className="text-secondary">{HINT[final.status]}</p>
          </div>
        ) : (
          <pre className="whitespace-pre-wrap break-words">
            {final.result?.stdout && <span className="text-primary">{final.result.stdout}</span>}
            {final.result?.stderr && <span className="text-err">{final.result.stderr}</span>}
            {!final.result?.stdout && !final.result?.stderr && (
              <span className="text-secondary">— sin salida —</span>
            )}
          </pre>
        )}
      </div>
    </div>
  );
}
