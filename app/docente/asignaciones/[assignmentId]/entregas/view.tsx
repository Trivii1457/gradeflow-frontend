"use client";
import { useState } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import Button, { ButtonLink } from "@/app/components/Button";
import StatusBadge from "@/app/components/StatusBadge";
import { Empty, Notice, Page, Pending, Title } from "@/app/components/ui";
import { api, type AssignmentDetail, type SubmissionPage } from "@/app/lib/api";
import { message } from "@/app/lib/errors";
import { formatDateTime, formatScore, plural } from "@/app/lib/format";
import { useGet } from "@/app/lib/hooks";
import { canRequeue, isActive, pageParam } from "@/app/lib/rules";

const SIZE = 20;

export default function Submissions() {
  const { assignmentId } = useParams<{ assignmentId: string }>();
  const page = pageParam(useSearchParams().get("pagina"));
  const assignment = useGet<AssignmentDetail>(`/assignments/${assignmentId}`);
  const list = useGet<SubmissionPage>(
    `/assignments/${assignmentId}/submissions?page=${page - 1}&size=${SIZE}`,
    (p) => p.items.some((s) => isActive(s.status)),
  );
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function requeue(id: string) {
    setBusy(id);
    setError(null);
    try {
      await api("POST", `/submissions/${id}/retry`);
    } catch (err) {
      setError(message(err));
    }
    setBusy(null);
    list.reload(); // también tras un error: un 409 indica que la fila ya cambió
  }

  const base = `/docente/asignaciones/${assignmentId}`;
  const pages = Math.ceil((list.data?.total ?? 0) / SIZE);

  return (
    <Page
      crumbs={[
        { label: "Mis cursos", href: "/docente/cursos" },
        { label: "Asignación", href: base },
        { label: "Entregas" },
      ]}
    >
      <Title
        sub={list.data && plural(list.data.total, "entrega", "entregas")}
        action={<Button onClick={list.reload}>Actualizar</Button>}
      >
        {assignment.data?.title ?? "Entregas"}
      </Title>
      {error && <Notice tone="err">{error}</Notice>}
      {list.data && list.error !== undefined && (
        <Notice tone="warn">No pudimos actualizar la lista. {message(list.error)}</Notice>
      )}
      {!list.data ? (
        <Pending error={list.error} retry={list.reload} />
      ) : list.data.total === 0 ? (
        <Empty title="Todavía no hay entregas" />
      ) : list.data.items.length === 0 ? (
        <Empty title="Esta página no tiene entregas">
          <ButtonLink href={`${base}/entregas`}>Ver las más recientes</ButtonLink>
        </Empty>
      ) : (
        <div className="overflow-x-auto rounded border border-line bg-surface">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line text-xs text-secondary">
              <tr>
                <th className="px-4 py-2.5 font-medium">Estudiante</th>
                <th className="px-4 py-2.5 font-medium">Estado</th>
                <th className="px-4 py-2.5 text-right font-medium">Nota</th>
                <th className="hidden px-4 py-2.5 font-medium sm:table-cell">Enviada</th>
                <th className="hidden px-4 py-2.5 font-medium md:table-cell">Actualizada</th>
                <th className="px-4 py-2.5">
                  <span className="sr-only">Acciones</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {list.data.items.map((s) => (
                <tr key={s.submissionId} className="h-13">
                  <td className="px-4 py-2">
                    <Link
                      href={`/docente/entregas/${s.submissionId}?asignacion=${assignmentId}&pagina=${page}`}
                      className="font-medium text-primary underline-offset-4 hover:underline"
                    >
                      {s.studentName ?? "Estudiante"}
                    </Link>
                  </td>
                  <td className="px-4 py-2">
                    <StatusBadge status={s.status} />
                  </td>
                  <td className="px-4 py-2 text-right font-mono text-primary">{formatScore(s.finalScore)}</td>
                  <td className="hidden px-4 py-2 whitespace-nowrap text-secondary sm:table-cell">
                    {formatDateTime(s.createdAt)}
                  </td>
                  <td className="hidden px-4 py-2 whitespace-nowrap text-secondary md:table-cell">
                    {formatDateTime(s.updatedAt)}
                  </td>
                  <td className="px-4 py-2 text-right">
                    {canRequeue(s, list.at) && (
                      <Button
                        disabled={busy !== null}
                        onClick={() => requeue(s.submissionId)}
                        aria-label={`Reencolar la entrega de ${s.studentName ?? "este estudiante"}`}
                      >
                        {busy === s.submissionId ? "Reencolando…" : "Reencolar"}
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {pages > 1 && (
        <nav aria-label="Páginas" className="flex items-center justify-between text-sm text-secondary">
          {page > 1 ? <ButtonLink href={`${base}/entregas?pagina=${page - 1}`}>Anterior</ButtonLink> : <span />}
          <span>
            Página {page} de {pages}
          </span>
          {page < pages ? (
            <ButtonLink href={`${base}/entregas?pagina=${page + 1}`}>Siguiente</ButtonLink>
          ) : (
            <span />
          )}
        </nav>
      )}
    </Page>
  );
}
