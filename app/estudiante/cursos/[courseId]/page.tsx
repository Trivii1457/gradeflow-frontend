import type { Metadata } from "next";
import { Suspense } from "react";
import Gate from "@/app/components/Gate";
import { PageSkeleton } from "@/app/components/ui";
import StudentCourse from "./view";

export const metadata: Metadata = { title: "Asignaciones" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Gate role="STUDENT">
        <StudentCourse />
      </Gate>
    </Suspense>
  );
}
