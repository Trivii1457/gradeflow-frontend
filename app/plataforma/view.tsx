"use client";
import Link from "next/link";
import { Notice, Page, Pending, Title } from "@/app/components/ui";
import type { PlatformSummary } from "@/app/lib/api";
import { useGet } from "@/app/lib/hooks";
import { PlatformNav } from "./nav";

const FIGURES = [
  ["organizations", "Organizaciones"],
  ["users", "Usuarios"],
  ["courses", "Cursos"],
  ["submissions", "Entregas"],
] as const;

/** P1: cifras de todo el servicio. El propietario no ve cursos ni entregas. */
export default function Summary() {
  const summary = useGet<PlatformSummary>("/platform/summary");
  const s = summary.data;
  return (
    <Page crumbs={[{ label: "Resumen" }]}>
      <PlatformNav />
      <Title>Resumen</Title>
      {!s ? (
        <Pending error={summary.error} retry={summary.reload} />
      ) : (
        <>
          {s.pendingPlanRequests > 0 && (
            <Notice
              tone="warn"
              action={
                <Link
                  href="/plataforma/organizaciones?filtro=pendientes"
                  className="text-sm text-accent underline underline-offset-4"
                >
                  Revisar
                </Link>
              }
            >
              {s.pendingPlanRequests === 1
                ? "1 solicitud de cambio de plan"
                : `${s.pendingPlanRequests} solicitudes de cambio de plan`}
            </Notice>
          )}
          <dl className="grid grid-cols-2 divide-line rounded border border-line bg-surface sm:grid-cols-4 sm:divide-x">
            {FIGURES.map(([key, label]) => (
              <div key={key} className="px-5 py-4">
                <dt className="text-sm text-secondary">{label}</dt>
                <dd className="mt-1 font-mono text-2xl text-primary">{s[key]}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </Page>
  );
}
