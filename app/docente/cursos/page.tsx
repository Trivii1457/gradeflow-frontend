import type { Metadata } from "next";
import { Suspense } from "react";
import Gate from "@/app/components/Gate";
import { PageSkeleton } from "@/app/components/ui";
import TeacherCourses from "./view";

export const metadata: Metadata = { title: "Mis cursos" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Gate role="TEACHER">
        <TeacherCourses />
      </Gate>
    </Suspense>
  );
}
