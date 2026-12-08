"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Tag } from "@/app/components/StatusBadge";
import { Empty, Page, Pending, Title } from "@/app/components/ui";
import type { Assignment, Course } from "@/app/lib/api";
import { formatDateTime } from "@/app/lib/format";
import { useGet } from "@/app/lib/hooks";

function Row({ a, now }: { a: Assignment; now: number }) {
  const late = a.dueDate !== null && Date.parse(a.dueDate) < now;
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-4">
      <div className="min-w-0 flex-1 basis-64">
        <div className={`font-medium break-words ${a.ready ? "text-primary" : "text-secondary"}`}>
          {a.title}
        </div>
        <p className="mt-0.5 text-sm text-secondary">
          {a.dueDate ? `Hasta el ${formatDateTime(a.dueDate)}` : "Sin fecha límite"}
        </p>
      </div>
      {!a.ready ? <Tag>Aún no disponible</Tag> : late && <Tag tone="warn">Plazo vencido</Tag>}
    </div>
  );
}

export default function StudentCourse() {
  const { courseId } = useParams<{ courseId: string }>();
  const courses = useGet<Course[]>("/courses"); // no existe GET /courses/{id}
  const assignments = useGet<Assignment[]>(`/courses/${courseId}/assignments`);
  const course = courses.data?.find((c) => c.id === courseId);

  return (
    <Page crumbs={[{ label: "Mis cursos", href: "/estudiante/cursos" }, { label: course?.name ?? "Curso" }]}>
      <Title sub={course?.description}>{course?.name ?? "Curso"}</Title>
      {!assignments.data ? (
        <Pending error={assignments.error} retry={assignments.reload} />
      ) : assignments.data.length === 0 ? (
        <Empty title="Este curso no tiene asignaciones todavía" />
      ) : (
        <ul className="divide-y divide-line rounded border border-line bg-surface">
          {assignments.data.map((a) => (
            <li key={a.id}>
              {a.ready ? (
                <Link
                  href={`/estudiante/asignaciones/${a.id}`}
                  className="block transition-colors hover:bg-surface2 focus-visible:outline-offset-[-2px]"
                >
                  <Row a={a} now={assignments.at} />
                </Link>
              ) : (
                <Row a={a} now={assignments.at} />
              )}
            </li>
          ))}
        </ul>
      )}
    </Page>
  );
}
