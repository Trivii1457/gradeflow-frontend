"use client";
import { useRef, useState, type ReactNode } from "react";
import { useParams } from "next/navigation";
import Button, { ButtonLink } from "@/app/components/Button";
import { PlusIcon, TrashIcon } from "@/app/components/icons";
import { Tag } from "@/app/components/StatusBadge";
import { Empty, Field, Notice, Page, Pending, Title } from "@/app/components/ui";
import { api, type AssignmentDetail, type Criterion, type TestCase } from "@/app/lib/api";
import { message, type Errors } from "@/app/lib/errors";
import { formatDateTime } from "@/app/lib/format";
import { useDraft, useGet } from "@/app/lib/hooks";
import { LIMITS, validateCases, validateRubric } from "@/app/lib/rules";

/** Lista editable que se guarda completa con un PUT. El borrador sobrevive a recargar. */
function ListEditor<T>({
  path,
  saved,
  onSaved,
  blank,
  max,
  validate,
  text,
  children,
}: {
  path: string;
  saved: T[];
  onSaved: (detail: AssignmentDetail) => void;
  blank: T;
  max: number;
  validate: (items: T[]) => Errors;
  text: { title: string; help: string; empty: string; add: string; save: string; item: string };
  children: (
    item: T,
    update: (patch: Partial<T>) => void,
    error: (field: string) => string,
  ) => ReactNode;
}) {
  const [draft, setDraft] = useDraft<T[]>(path);
  const [checked, setChecked] = useState(false); // los errores salen tras el primer intento
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ tone: "ok" | "warn" | "err"; text: string } | null>(null);
  const section = useRef<HTMLElement>(null);

  const items = draft ?? saved;
  const errors = validate(items);

  function change(next: T[]) {
    setDraft(next);
    setResult(null);
  }

  async function save() {
    setChecked(true);
    if (Object.keys(errors).length > 0) {
      setResult({ tone: "warn", text: "Revisa los campos marcados." });
      // Tras pintar las marcas: el campo con error puede estar fuera de la vista.
      requestAnimationFrame(() =>
        section.current?.querySelector<HTMLElement>("[aria-invalid]")?.focus(),
      );
      return;
    }
    setBusy(true);
    try {
      onSaved(await api<AssignmentDetail>("PUT", path, items));
      setDraft(null);
      setChecked(false);
      setResult({ tone: "ok", text: "Guardado." });
    } catch (err) {
      setResult({ tone: "err", text: message(err) });
    }
    setBusy(false);
  }

  function discard() {
    if (!window.confirm("¿Descartar los cambios sin guardar?")) return;
    setDraft(null);
    setChecked(false);
    setResult(null);
  }

  return (
    <section ref={section} aria-label={text.title} className="space-y-4">
      <div>
        <h2 className="text-base font-semibold text-primary">
          {text.title}{" "}
          <span className="font-mono text-xs font-normal text-secondary">
            {items.length} de {max}
          </span>
        </h2>
        <p className="mt-1 max-w-[72ch] text-sm text-secondary">{text.help}</p>
      </div>
      {items.length === 0 && <Empty title={text.empty} />}
      {/* Mientras se guarda no se edita: la respuesta reemplaza la lista. */}
      <fieldset disabled={busy} className="space-y-3">
        {items.map((item, i) => (
          <fieldset key={i} className="relative rounded border border-line bg-surface p-4">
            <legend className="sr-only">
              {text.item} {i + 1}
            </legend>
            {children(
              item,
              (patch) => change(items.map((it, j) => (j === i ? { ...it, ...patch } : it))),
              (field) => (checked ? (errors[`${i}.${field}`] ?? "") : ""),
            )}
            <Button
              variant="ghost"
              className="absolute top-2 right-2 px-2"
              icon={<TrashIcon />}
              aria-label={`Eliminar ${text.item.toLowerCase()} ${i + 1}`}
              title="Eliminar"
              onClick={() => change(items.filter((_, j) => j !== i))}
            />
          </fieldset>
        ))}
      </fieldset>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          icon={<PlusIcon />}
          disabled={busy || items.length >= max}
          onClick={() => change([...items, blank])}
        >
          {text.add}
        </Button>
        <Button variant="primary" disabled={busy || draft === null} onClick={save}>
          {busy ? "Guardando…" : text.save}
        </Button>
        {draft !== null && !busy && (
          <>
            <Button variant="ghost" onClick={discard}>
              Descartar cambios
            </Button>
            <span className="text-sm text-warn">Cambios sin guardar</span>
          </>
        )}
      </div>
      {result && <Notice tone={result.tone}>{result.text}</Notice>}
    </section>
  );
}

const BLANK_CASE: TestCase = { name: "", stdin: "", expectedOutput: "", hidden: false };
const BLANK_CRITERION: Criterion = { name: "", description: "", maxScore: 5 };

const CASES_TEXT = {
  title: "Casos de prueba",
  help: "El programa recibe la entrada y su salida se compara con la esperada. Se ignoran los espacios al final de cada línea y las líneas vacías del final; el resto cuenta. Guardar no recalcula entregas ya evaluadas.",
  empty: "Añade al menos un caso",
  add: "Añadir caso",
  save: "Guardar casos",
  item: "Caso",
};
const RUBRIC_TEXT = {
  title: "Rúbrica",
  help: "Una IA puntúa cada criterio de 0 a su máximo. Describe en concreto qué esperas ver en el código.",
  empty: "Añade al menos un criterio",
  add: "Añadir criterio",
  save: "Guardar rúbrica",
  item: "Criterio",
};

export default function AssignmentSetup() {
  const { assignmentId } = useParams<{ assignmentId: string }>();
  const path = `/assignments/${assignmentId}`;
  const detail = useGet<AssignmentDetail>(path);
  const a = detail.data;

  return (
    <Page
      crumbs={[
        { label: "Mis cursos", href: "/docente/cursos" },
        ...(a?.courseId ? [{ label: "Curso", href: `/docente/cursos/${a.courseId}` }] : []),
        { label: a?.title ?? "Asignación" },
      ]}
    >
      {!a ? (
        <Pending error={detail.error} retry={detail.reload} />
      ) : (
        <>
          <Title
            action={<ButtonLink href={`/docente/asignaciones/${assignmentId}/entregas`}>Ver entregas</ButtonLink>}
            sub={
              <>
                {a.dueDate ? `Hasta el ${formatDateTime(a.dueDate)}` : "Sin fecha límite"}. Pruebas{" "}
                {a.testsWeight} %, rúbrica {100 - a.testsWeight} %.
              </>
            }
          >
            {a.title}
          </Title>
          {a.ready ? (
            <Tag tone="ok">Acepta entregas</Tag>
          ) : (
            <Notice tone="warn">
              Falta configurar. Guarda al menos un caso y un criterio para que acepte entregas.
            </Notice>
          )}
          {a.description && (
            <details className="rounded border border-line bg-surface">
              <summary className="cursor-pointer px-4 py-2.5 text-sm text-secondary transition-colors hover:text-primary">
                Ver el enunciado
              </summary>
              <p className="max-w-[72ch] border-t border-line px-4 py-3 text-sm leading-relaxed break-words whitespace-pre-wrap">
                {a.description}
              </p>
            </details>
          )}

          <ListEditor<TestCase>
            path={`${path}/test-cases`}
            saved={a.testCases}
            onSaved={detail.setData}
            blank={BLANK_CASE}
            max={LIMITS.cases}
            validate={validateCases}
            text={CASES_TEXT}
          >
            {(c, update, error) => (
              <div className="space-y-4">
                <Field
                  label="Nombre"
                  className="pr-10"
                  value={c.name}
                  onChange={(e) => update({ name: e.target.value })}
                  error={error("name")}
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field
                    label="Entrada"
                    multiline
                    mono
                    spellCheck={false}
                    value={c.stdin}
                    onChange={(e) => update({ stdin: e.target.value })}
                    error={error("stdin")}
                  />
                  <Field
                    label="Salida esperada"
                    multiline
                    mono
                    spellCheck={false}
                    value={c.expectedOutput}
                    onChange={(e) => update({ expectedOutput: e.target.value })}
                    error={error("expectedOutput")}
                  />
                </div>
                <label className="flex w-fit cursor-pointer items-start gap-2 text-sm text-primary">
                  <input
                    type="checkbox"
                    checked={c.hidden}
                    onChange={(e) => update({ hidden: e.target.checked })}
                    className="mt-0.5 size-4 accent-accent"
                  />
                  <span>
                    Caso oculto
                    <span className="block text-xs text-secondary">
                      El estudiante solo verá el nombre y si pasó.
                    </span>
                  </span>
                </label>
              </div>
            )}
          </ListEditor>

          <ListEditor<Criterion>
            path={`${path}/rubric`}
            saved={a.rubric}
            onSaved={detail.setData}
            blank={BLANK_CRITERION}
            max={LIMITS.criteria}
            validate={validateRubric}
            text={RUBRIC_TEXT}
          >
            {(c, update, error) => (
              <div className="space-y-4">
                <div className="grid gap-4 pr-10 sm:grid-cols-[1fr_9rem]">
                  <Field
                    label="Nombre"
                    value={c.name}
                    onChange={(e) => update({ name: e.target.value })}
                    error={error("name")}
                  />
                  <Field
                    label="Puntaje máximo"
                    type="number"
                    min={1}
                    step={1}
                    value={c.maxScore}
                    onChange={(e) =>
                      update({ maxScore: e.target.value === "" ? "" : Number(e.target.value) })
                    }
                    error={error("maxScore")}
                  />
                </div>
                <Field
                  label="Descripción"
                  multiline
                  rows={2}
                  value={c.description}
                  onChange={(e) => update({ description: e.target.value })}
                  error={error("description")}
                />
              </div>
            )}
          </ListEditor>
        </>
      )}
    </Page>
  );
}
