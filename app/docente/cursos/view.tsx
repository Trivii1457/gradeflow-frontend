"use client";
import { useState } from "react";
import Link from "next/link";
import Button from "@/app/components/Button";
import { PlusIcon } from "@/app/components/icons";
import { CopyCode, Empty, Field, Notice, Page, Pending, Title } from "@/app/components/ui";
import { api, type Course } from "@/app/lib/api";
import { formatDate } from "@/app/lib/format";
import { required, useForm, useGet } from "@/app/lib/hooks";

function CourseForm({ onDone, onCancel }: { onDone: (c: Course) => void; onCancel: () => void }) {
  const form = useForm(
    (v) => ({ name: required(v.name) }),
    async (v) => onDone(await api<Course>("POST", "/courses", v)),
  );
  return (
    <form
      noValidate
      onSubmit={form.onSubmit}
      aria-label="Crear curso"
      className="space-y-4 rounded border border-line bg-surface p-5"
    >
      {form.errors[""] && <Notice tone="err">{form.errors[""]}</Notice>}
      <Field label="Nombre del curso" name="name" autoFocus error={form.errors.name} />
      <Field
        label="Descripción (opcional)"
        name="description"
        multiline
        rows={3}
        error={form.errors.description}
      />
      <div className="flex gap-2">
        <Button variant="primary" type="submit" disabled={form.busy}>
          {form.busy ? "Creando…" : "Crear curso"}
        </Button>
        <Button variant="ghost" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}

export default function TeacherCourses() {
  const courses = useGet<Course[]>("/courses");
  const [creating, setCreating] = useState(false);
  const [created, setCreated] = useState<Course | null>(null);

  function done(course: Course) {
    if (courses.data) courses.setData([course, ...courses.data]);
    else courses.reload();
    setCreated(course);
    setCreating(false);
  }
  const open = (
    <Button variant="primary" icon={<PlusIcon />} onClick={() => setCreating(true)}>
      Crear curso
    </Button>
  );

  return (
    <Page crumbs={[{ label: "Mis cursos" }]}>
      <Title action={!creating && !!courses.data?.length && open}>Mis cursos</Title>
      {creating && <CourseForm onDone={done} onCancel={() => setCreating(false)} />}
      {created && !creating && (
        <Notice tone="ok" action={<CopyCode code={created.inviteCode} />}>
          Curso creado. Comparte este código para que tus estudiantes se unan.
        </Notice>
      )}
      {!courses.data ? (
        <Pending error={courses.error} retry={courses.reload} />
      ) : courses.data.length === 0 ? (
        !creating && <Empty title="Aún no tienes cursos">{open}</Empty>
      ) : (
        <ul className="divide-y divide-line rounded border border-line bg-surface">
          {courses.data.map((c) => (
            <li key={c.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-4">
              <div className="min-w-0 flex-1 basis-64">
                <Link
                  href={`/docente/cursos/${c.id}`}
                  className="font-medium break-words text-primary underline-offset-4 hover:underline"
                >
                  {c.name}
                </Link>
                {c.description && (
                  <p className="mt-0.5 line-clamp-2 text-sm break-words text-secondary">{c.description}</p>
                )}
                <p className="mt-1 text-xs text-secondary">Creado el {formatDate(c.createdAt)}</p>
              </div>
              <CopyCode code={c.inviteCode} />
            </li>
          ))}
        </ul>
      )}
    </Page>
  );
}
