import type { Metadata } from "next";
import { Suspense } from "react";
import Gate from "@/app/components/Gate";
import { PageSkeleton } from "@/app/components/ui";
import SubmissionScreen from "@/app/components/SubmissionScreen";

export const metadata: Metadata = { title: "Entrega" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Gate role="TEACHER">
        <SubmissionScreen teacher />
      </Gate>
    </Suspense>
  );
}
