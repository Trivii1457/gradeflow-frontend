import type { Metadata } from "next";
import { Suspense } from "react";
import Gate from "@/app/components/Gate";
import { PageSkeleton } from "@/app/components/ui";
import Organization from "./view";

export const metadata: Metadata = { title: "Organización" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Gate role="ADMIN">
        <Organization />
      </Gate>
    </Suspense>
  );
}
