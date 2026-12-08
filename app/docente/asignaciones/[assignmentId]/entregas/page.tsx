import type { Metadata } from "next";
import { Suspense } from "react";
import Gate from "@/app/components/Gate";
import { PageSkeleton } from "@/app/components/ui";
import Submissions from "./view";

export const metadata: Metadata = { title: "Entregas" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Gate role="TEACHER">
        <Submissions />
      </Gate>
    </Suspense>
  );
}
