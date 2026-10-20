"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Header from "../components/Header";
import StatusBadge from "../components/StatusBadge";
import { BackIcon, CopyIcon } from "../components/icons";
import { loadSubmissions, type SubmissionRecord } from "../lib/submissions";

function timeAgo(ts: number): string {
  const s = Math.round((Date.now() - ts) / 1000);
  if (s < 60) return "hace un momento";
  const m = Math.round(s / 60);
  if (m < 60) return `hace ${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `hace ${h} h`;
  return new Date(ts).toLocaleDateString("es");
}

export default function Entregas() {
  const [items, setItems] = useState<SubmissionRecord[] | null>(null);
  useEffect(() => setItems(loadSubmissions()), []);

  return (
    <>
      <Header
        center="Mis entregas"
        right={
          <Link
            href="/"
            className="inline-flex h-8 items-center gap-1.5 rounded px-3 text-sm font-medium text-secondary transition-colors hover:text-primary"
          >
            <BackIcon width={15} height={15} />
            Editor
          </Link>
        }
      />
      <main className="min-h-0 flex-1 overflow-auto">
        <div className="mx-auto max-w-3xl px-5 py-8">
          <h1 className="mb-1 text-xl font-semibold tracking-tight text-primary">Entregas</h1>
          <p className="mb-6 text-sm text-secondary">
            Historial de esta sesión en este navegador.
          </p>

          {items === null ? null : items.length === 0 ? (
            <div className="rounded border border-dashed border-line px-6 py-16 text-center">
              <p className="text-primary">Aún no has enviado ninguna entrega.</p>
              <p className="mt-1 text-sm text-secondary">
                Vuelve al{" "}
                <Link href="/" className="text-accent hover:text-accent-hover">
                  editor
                </Link>{" "}
                y pulsa Enviar.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-line overflow-hidden rounded border border-line">
              {items.map((it) => (
                <li key={it.id} className="bg-surface">
                  <details className="group">
                    <summary className="flex cursor-pointer items-center gap-3 px-4 py-3 hover:bg-surface2 [&::-webkit-details-marker]:hidden">
                      <StatusBadge status={it.status} />
                      <span className="truncate font-mono text-xs text-secondary">
                        {it.id.slice(0, 8)}
                      </span>
                      <span className="ml-auto shrink-0 text-xs text-secondary">
                        {timeAgo(it.at)}
                      </span>
                    </summary>
                    <div className="border-t border-line px-4 py-3">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="font-mono text-xs text-secondary">{it.id}</span>
                        <button
                          type="button"
                          onClick={() => navigator.clipboard?.writeText(it.id)}
                          className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-xs text-secondary transition-colors hover:text-primary"
                        >
                          <CopyIcon width={13} height={13} />
                          Copiar id
                        </button>
                      </div>
                      <pre className="overflow-auto rounded border border-line bg-base px-3 py-2 font-mono text-[13px] text-primary">
                        {it.code}
                      </pre>
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </>
  );
}
