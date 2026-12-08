"use client";
import { useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Button, { ButtonLink } from "./Button";
import CodeView from "./CodeView";
import Header from "./Header";
import ReportPane from "./ReportPane";
import Split from "./Split";
import StatusBadge from "./StatusBadge";
import { Empty, Notice, Page, Pending } from "./ui";
import { api, type Report, type Status, type SubmissionPage } from "../lib/api";
import { ApiError, message } from "../lib/errors";
import { formatDateTime } from "../lib/format";
import { useGet, useSubmission } from "../lib/hooks";
import { canRequeue, pageParam } from "../lib/rules";

const STEPS = ["En cola", "Evaluando", "Evaluada"];

const PROGRESS: Partial<Record<Status, { step: number; text: string }>> = {
  QUEUED: { step: 0, text: "La entrega espera su turno." },
  RUNNING: { step: 1, text: "Estamos ejecutando el código y revisándolo." },
  RETRYING: {
    step: 1,
    text: "Tuvimos un problema y lo estamos intentando de nuevo. No necesitas hacer nada.",
  },
};

function Progress({ step, text }: { step: number; text: string }) {
  return (
    <div className="space-y-4">
      <ol className="space-y-3 font-mono text-sm">
        {STEPS.map((label, i) => (
          <li
            key={label}
            aria-current={i === step ? "step" : undefined}
            className={`flex items-center gap-3 ${
              i === step ? "text-accent" : i < step ? "text-primary" : "text-secondary"
            }`}
          >
            <span
              className={`size-2 rounded-full ${
                i === step ? "animate-pulse bg-accent" : i < step ? "bg-primary" : "bg-gutter"
              }`}
            />
            {label}
          </li>
        ))}
      </ol>
      <p className="text-sm text-primary">{text}</p>
    </div>
  );
}

/** Estado, reporte y código de una entrega. El servidor decide qué ve cada rol. */
export default function SubmissionScreen({ teacher = false }: { teacher?: boolean }) {
  const { submissionId } = useParams<{ submissionId: string }>();
  const params = useSearchParams();
  // GET /submissions/{id} no dice de qué asignación es: el enlace la trae en la URL.
  const assignmentId = encodeURIComponent(params.get("asignacion") ?? "");
  const page = pageParam(params.get("pagina"));

  const poll = useSubmission(submissionId);
  const view = poll.view;
  const report = useGet<Report>(
    view?.status === "GRADED" ? `/submissions/${submissionId}/report` : null,
  );
  // El nombre del estudiante solo viene en la lista.
  const list = useGet<SubmissionPage>(
    teacher && assignmentId
      ? `/assignments/${assignmentId}/submissions?page=${page - 1}&size=20`
      : null,
  );
  const student = list.data?.items.find((s) => s.submissionId === submissionId)?.studentName;

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function requeue() {
    setBusy(true);
    setError(null);
    try {
      await api("POST", `/submissions/${submissionId}/retry`);
    } catch (err) {
      setError(message(err));
    }
    setBusy(false);
    poll.restart();
  }

  const home = teacher ? "/docente" : "/estudiante";
  const back = !assignmentId
    ? `${home}/cursos`
    : teacher
      ? `/docente/asignaciones/${assignmentId}/entregas?pagina=${page}`
      : `/estudiante/asignaciones/${assignmentId}`;
  const name = student ?? (teacher ? "Entrega" : "Mi entrega");
  const crumbs = [
    { label: "Mis cursos", href: `${home}/cursos` },
    ...(assignmentId ? [{ label: teacher ? "Entregas" : "Asignación", href: back }] : []),
    { label: name },
  ];

  if (!view) {
    const gone = poll.error instanceof ApiError && [400, 403, 404].includes(poll.error.status);
    return (
      <Page crumbs={crumbs}>
        {gone ? (
          <Empty title="No encontramos esa entrega">
            <ButtonLink href={back}>Volver</ButtonLink>
          </Empty>
        ) : (
          <Pending
            error={poll.error ?? (poll.offline ? new ApiError(0, "Network error") : undefined)}
            retry={poll.restart}
          />
        )}
      </Page>
    );
  }

  const progress = PROGRESS[view.status];
  const failed = view.status === "FAILED";

  const result = (
    <div className="space-y-6 bg-surface px-5 py-5 md:h-full md:overflow-auto">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="min-w-0 text-xl font-semibold tracking-tight break-words text-primary">{name}</h1>
          <div role="status">
            <StatusBadge status={view.status} />
          </div>
        </div>
        <p className="text-sm text-secondary">Enviada el {formatDateTime(view.createdAt)}</p>
      </div>

      {error && <Notice tone="err">{error}</Notice>}
      {poll.error !== undefined && (
        <Notice tone="err" action={<Button onClick={poll.restart}>Reintentar</Button>}>
          {message(poll.error)}
        </Notice>
      )}
      {poll.expired ? (
        <Notice tone="warn" action={<Button onClick={poll.restart}>Consultar de nuevo</Button>}>
          La evaluación tarda más de lo normal. Vuelve en unos minutos.
        </Notice>
      ) : (
        poll.offline && <Notice tone="warn">Sin conexión con el servidor. Seguimos intentándolo.</Notice>
      )}

      {progress && <Progress {...progress} />}
      {failed && (
        <p className="text-sm text-primary">
          {teacher
            ? "La evaluación falló por un problema del sistema, no del código. Puedes reencolarla."
            : "No pudimos evaluar esta entrega. No es un error de tu código."}
        </p>
      )}
      {view.status === "GRADED" &&
        (report.data ? (
          <ReportPane report={report.data} />
        ) : (
          <Pending
            error={report.error}
            retry={() => {
              poll.restart();
              report.reload();
            }}
          />
        ))}

      {teacher && canRequeue(view, poll.at) && (
        <Button variant="primary" disabled={busy} onClick={requeue}>
          {busy ? "Reencolando…" : "Reencolar"}
        </Button>
      )}
      {!teacher && !progress && assignmentId && (
        <ButtonLink href={back} variant={failed ? "primary" : "secondary"}>
          {failed ? "Enviar de nuevo" : "Volver al editor"}
        </ButtonLink>
      )}
    </div>
  );

  return (
    <>
      <Header crumbs={crumbs} />
      <main className="min-h-0 flex-1 overflow-y-auto md:overflow-hidden">
        <Split a={result} b={<CodeView files={view.files} annotations={report.data?.annotations} />} />
      </main>
    </>
  );
}
