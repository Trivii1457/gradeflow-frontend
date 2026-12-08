"use client";
import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import Button from "@/app/components/Button";
import { PlusIcon } from "@/app/components/icons";
import { Tag } from "@/app/components/StatusBadge";
import { CopyCode, Empty, Field, Notice, Page, Pending, Title } from "@/app/components/ui";
import { api, type Assignment, type Course } from "@/app/lib/api";
import { formatDateTime } from "@/app/lib/format";
import { required, useForm, useGet } from "@/app/lib/hooks";

function AssignmentForm({
  courseId,
  onDone,
  onCancel,
}: {
  courseId: string;
  onDone: (a: Assignment) => void;
  onCancel: () => void;
}) {
  const [weight, setWeight] = useState("70");
  const validWeight = /^\d{1,3}$/.test(weight) && Number(weight) <= 100;
  const form = useForm(
    (v) => ({
      title: required(v.title),
      dueDate: v.dueDate && Date.parse(v.dueDate) < Date.now() ? "Esa fecha ya pasó." : undefined,
      testsWeight: validWeight ? undefined : "Escribe un entero de 0 a 100.",
    }),
    async (v) =>
      onDone(
        await api<Assignment>("POST", `/courses/${courseId}/assignments`, {
          title: v.title,
          description: v.description,
          dueDate: v.dueDate ? new Date(v.dueDate).toISOString() : null,
          testsWeight: Number(v.testsWeight),
        }),
      ),
  );
  return (
    <form
      noValidate
      onSubmit={form.onSubmit}
      aria-label="Crear asignación"
      className="space-y-4 rounded border border-line bg-surface p-5"
    >
      <Notice tone="warn">
        Revisa bien estos datos: no se pueden cambiar después de crear la asignación. Los casos y la
        rúbrica se configuran en el siguiente paso y sí se pueden editar.
      </Notice>
      {form.errors[""] && <Notice tone="err">{form.errors[""]}</Notice>}
      <Field label="Título" name="title" autoFocus error={form.errors.title} />
      <Field
        label="Enunciado"
        name="description"
        multiline
        rows={8}
        hint="Texto plano. Explica qué lee el programa por la entrada y qué debe imprimir."
        error={form.errors.description}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Fecha límite (opcional)"
          name="dueDate"
          type="datetime-local"
          hint="En tu hora local. Sin fecha, la entrega queda abierta."
          error={form.errors.dueDate}
        />
        <Field
          label="Peso de las pruebas (%)"
          name="testsWeight"
          type="number"
          min={0}
          max={100}
          step={1}
          value={weight}
          onChange={(e) => setWeight(e.target.value)}
          hint={validWeight ? `La rúbrica aporta el ${100 - Number(weight)} % restante.` : undefined}
          error={form.errors.testsWeight}
        />
      </div>
      <div className="flex gap-2">
        <Button variant="primary" type="submit" disabled={form.busy}>
          {form.busy ? "Creando…" : "Crear asignación"}
        </Button>
        <Button variant="ghost" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}

export default function TeacherCourse() {
  const { courseId } = useParams<{ courseId: string }>();
  const router = useRouter();
  const courses = useGet<Course[]>("/courses"); // no existe GET /courses/{id}
  const assignments = useGet<Assignment[]>(`/courses/${courseId}/assignments`);
  const [creating, setCreating] = useState(false);
  const course = courses.data?.find((c) => c.id === courseId);

  const open = (
    <Button variant="primary" icon={<PlusIcon />} onClick={() => setCreating(true)}>
      Crear asignación
    </Button>
  );

  return (
    <Page crumbs={[{ label: "Mis cursos", href: "/docente/cursos" }, { label: course?.name ?? "Curso" }]}>
      <Title sub={course?.description} action={course && <CopyCode code={course.inviteCode} />}>
        {course?.name ?? "Curso"}
      </Title>
      {creating && (
        <AssignmentForm
          courseId={courseId}
          onCancel={() => setCreating(false)}
          onDone={(a) => {
            setCreating(false);
            router.push(`/docente/asignaciones/${a.id}`);
          }}
        />
      )}
      {!assignments.data ? (
        <Pending error={assignments.error} retry={assignments.reload} />
      ) : assignments.data.length === 0 ? (
        !creating && <Empty title="Este curso no tiene asignaciones">{open}</Empty>
      ) : (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-primary">Asignaciones</h2>
            {!creating && open}
          </div>
          <ul className="divide-y divide-line rounded border border-line bg-surface">
            {assignments.data.map((a) => (
              <li
                key={a.id}
                className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3"
              >
                <div className="min-w-0 flex-1 basis-64">
                  <Link
                    href={`/docente/asignaciones/${a.id}`}
                    className="font-medium break-words text-primary underline-offset-4 hover:underline"
                  >
                    {a.title}
                  </Link>
                  <p className="mt-0.5 text-sm text-secondary">
                    {a.dueDate ? `Hasta el ${formatDateTime(a.dueDate)}` : "Sin fecha límite"}. Pruebas{" "}
                    {a.testsWeight} %, rúbrica {100 - a.testsWeight} %.
                  </p>
                </div>
                {a.ready ? (
                  <Link
                    href={`/docente/asignaciones/${a.id}/entregas`}
                    className="text-sm text-accent underline-offset-4 hover:underline"
                  >
                    Ver entregas
                  </Link>
                ) : (
                  <Tag tone="warn">Falta configurar</Tag>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </Page>
  );
}
