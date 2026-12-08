"use client";
import { useState } from "react";
import Link from "next/link";
import Button from "@/app/components/Button";
import { Empty, Field, Notice, Page, Pending, Title } from "@/app/components/ui";
import { api, type Course } from "@/app/lib/api";
import { ApiError } from "@/app/lib/errors";
import { required, useForm, useGet } from "@/app/lib/hooks";

export default function StudentCourses() {
  const courses = useGet<Course[]>("/courses");
  const [joined, setJoined] = useState<string | null>(null);
  const form = useForm(
    (v) => ({ inviteCode: required(v.inviteCode) }),
    async (v) => {
      setJoined(null);
      try {
        await api("POST", "/courses/join", { inviteCode: v.inviteCode });
        setJoined("Te uniste al curso.");
      } catch (err) {
        if (err instanceof ApiError && err.status === 404) {
          return { inviteCode: "No existe un curso con ese código." };
        }
        // Ya estaba matriculado: el resultado es el que quería.
        if (!(err instanceof ApiError && err.status === 409)) throw err;
        setJoined("Ya estás en este curso.");
      }
      courses.reload();
    },
  );

  return (
    <Page crumbs={[{ label: "Mis cursos" }]}>
      <Title>Mis cursos</Title>
      <form
        noValidate
        onSubmit={form.onSubmit}
        aria-label="Unirme a un curso"
        className="space-y-3 rounded border border-line bg-surface p-5"
      >
        <div className="flex flex-wrap items-start gap-3">
          <Field
            label="Código del curso"
            name="inviteCode"
            mono
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            className="w-full sm:w-64"
            hint="Tiene 8 caracteres. Te lo da tu docente."
            error={form.errors.inviteCode}
          />
          <Button variant="primary" type="submit" disabled={form.busy} className="sm:mt-[26px]">
            {form.busy ? "Uniéndote…" : "Unirme a un curso"}
          </Button>
        </div>
        {form.errors[""] && <Notice tone="err">{form.errors[""]}</Notice>}
        {joined && <Notice tone="ok">{joined}</Notice>}
      </form>
      {!courses.data ? (
        <Pending error={courses.error} retry={courses.reload} />
      ) : courses.data.length === 0 ? (
        <Empty title="Aún no estás en ningún curso">Pide el código a tu docente.</Empty>
      ) : (
        <ul className="divide-y divide-line rounded border border-line bg-surface">
          {courses.data.map((c) => (
            <li key={c.id}>
              <Link
                href={`/estudiante/cursos/${c.id}`}
                className="block px-4 py-4 transition-colors hover:bg-surface2 focus-visible:outline-offset-[-2px]"
              >
                <span className="font-medium break-words text-primary">{c.name}</span>
                {c.description && (
                  <span className="mt-0.5 line-clamp-2 text-sm break-words text-secondary">
                    {c.description}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Page>
  );
}
