"use client";
import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import Button, { ButtonLink } from "@/app/components/Button";
import CodeEditor from "@/app/components/CodeEditor";
import Header from "@/app/components/Header";
import { SendIcon } from "@/app/components/icons";
import ProblemPane from "@/app/components/ProblemPane";
import Split from "@/app/components/Split";
import StatusBadge from "@/app/components/StatusBadge";
import { Empty, Notice, Page, Pending, Skeleton, Tabs } from "@/app/components/ui";
import {
  api,
  type AssignmentDetail,
  type SourceFile,
  type SubmissionPage,
  type SubmissionView,
} from "@/app/lib/api";
import { message } from "@/app/lib/errors";
import { formatDateTime, formatScore } from "@/app/lib/format";
import { useDraft, useGet } from "@/app/lib/hooks";
import { isActive, mainFirst, validateFiles } from "@/app/lib/rules";

const STARTER: SourceFile[] = [{ path: "main.py", content: "" }];

export default function Workspace() {
  const { assignmentId } = useParams<{ assignmentId: string }>();
  const router = useRouter();
  const path = `/assignments/${assignmentId}`;
  const assignment = useGet<AssignmentDetail>(path);
  const list = useGet<SubmissionPage>(`${path}/submissions?size=20`, (p) =>
    p.items.some((s) => isActive(s.status)),
  );
  // Sin borrador, el editor parte de la última entrega.
  const latest = list.data?.items[0];
  const last = useGet<SubmissionView>(latest ? `/submissions/${latest.submissionId}` : null);

  const [draft, setDraft] = useDraft<SourceFile[]>(path);
  const [tab, setTab] = useState<"problem" | "mine">("problem");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const a = assignment.data;
  const crumbs = [
    { label: "Mis cursos", href: "/estudiante/cursos" },
    ...(a?.courseId ? [{ label: "Curso", href: `/estudiante/cursos/${a.courseId}` }] : []),
    { label: a?.title ?? "Asignación" },
  ];
  if (!a) {
    return (
      <Page crumbs={crumbs}>
        <Pending error={assignment.error} retry={assignment.reload} />
      </Page>
    );
  }

  const submitted = last.data?.files;
  const files =
    draft ??
    (submitted
      ? Object.keys(submitted)
          .sort(mainFirst)
          .map((p) => ({ path: p, content: submitted[p] }))
      : STARTER);
  const loadingFiles =
    draft === null && (list.data ? !!latest && !last.data && !last.error : !list.error);
  const problems = validateFiles(files);
  const active = list.data?.items.find((s) => isActive(s.status));
  const linkTo = (id: string) => `/estudiante/entregas/${id}?asignacion=${assignmentId}`;

  async function send() {
    setSending(true);
    setError(null);
    try {
      const res = await api<{ submissionId: string }>("POST", `${path}/submissions`, { files });
      setDraft(files); // el editor conserva lo enviado aunque no se hubiera tocado
      router.push(linkTo(res.submissionId));
    } catch (err) {
      setError(message(err));
      // Un 409 es "en curso" o "sin configurar", y un 503 deja la entrega fallida en la
      // lista: en todos los casos lo aclaran los datos recargados.
      assignment.reload();
      list.reload();
    }
    setSending(false);
  }

  function reset() {
    const to = latest ? "volver a tu última entrega" : "vaciar el editor";
    if (window.confirm(`¿Descartar los cambios y ${to}?`)) setDraft(null);
  }

  const problem = (
    <div className="flex flex-col bg-surface md:h-full">
      <Tabs
        label="Asignación"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: "problem", label: "Enunciado" },
          { id: "mine", label: "Mis entregas" },
        ]}
      />
      <div
        role="tabpanel"
        aria-label={tab === "problem" ? "Enunciado" : "Mis entregas"}
        className="min-h-0 flex-1 overflow-auto px-5 py-5"
      >
        {tab === "problem" ? (
          <ProblemPane assignment={a} now={assignment.at} />
        ) : !list.data ? (
          <Pending error={list.error} retry={list.reload} />
        ) : list.data.items.length === 0 ? (
          <Empty title="Aún no has entregado" />
        ) : (
          <ul className="divide-y divide-line rounded border border-line">
            {list.data.items.map((s) => (
              <li key={s.submissionId}>
                <Link
                  href={linkTo(s.submissionId)}
                  className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 text-sm transition-colors hover:bg-surface2 focus-visible:outline-offset-[-2px]"
                >
                  <StatusBadge status={s.status} />
                  <span className="text-secondary">{formatDateTime(s.createdAt)}</span>
                  <span className="ml-auto font-mono text-primary">{formatScore(s.finalScore)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );

  const notice = active ? (
    <Notice
      tone="warn"
      action={<ButtonLink href={linkTo(active.submissionId)}>Ver su estado</ButtonLink>}
    >
      Tienes una entrega en evaluación. Podrás enviar otra cuando termine.
    </Notice>
  ) : !a.ready ? (
    <Notice tone="warn">Esta tarea todavía no está lista para recibir entregas.</Notice>
  ) : (
    error && <Notice tone="err">{error}</Notice>
  );

  return (
    <>
      <Header
        crumbs={crumbs}
        right={
          <Button
            variant="primary"
            icon={<SendIcon />}
            onClick={send}
            disabled={sending || loadingFiles || problems.length > 0 || !!active || !a.ready}
          >
            {sending ? "Enviando…" : "Enviar"}
          </Button>
        }
      />
      <main className="min-h-0 flex-1 overflow-y-auto md:overflow-hidden">
        <Split
          a={problem}
          b={
            <div className="flex flex-col bg-surface md:h-full">
              {notice && <div className="shrink-0 border-b border-line p-3">{notice}</div>}
              <div className="min-h-0 flex-1">
                {loadingFiles ? (
                  <div className="p-5">
                    <Skeleton />
                  </div>
                ) : (
                  <CodeEditor
                    files={files}
                    // Un editor recién abierto y vacío no es un error que señalar.
                    problems={draft === null ? [] : problems}
                    onChange={setDraft}
                    onReset={draft === null ? undefined : reset}
                  />
                )}
              </div>
            </div>
          }
        />
      </main>
    </>
  );
}
