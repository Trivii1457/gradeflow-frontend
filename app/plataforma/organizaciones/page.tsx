import type { Metadata } from "next";
import { Suspense } from "react";
import Gate from "@/app/components/Gate";
import { PageSkeleton } from "@/app/components/ui";
import Organizations from "./view";

export const metadata: Metadata = { title: "Organizaciones" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Gate role="PLATFORM_ADMIN">
        <Organizations />
      </Gate>
    </Suspense>
  );
}
