import type { Metadata } from "next";
import { Suspense } from "react";
import Gate from "@/app/components/Gate";
import { PageSkeleton } from "@/app/components/ui";
import TeacherCourse from "./view";

export const metadata: Metadata = { title: "Asignaciones" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Gate role="TEACHER">
        <TeacherCourse />
      </Gate>
    </Suspense>
  );
}
