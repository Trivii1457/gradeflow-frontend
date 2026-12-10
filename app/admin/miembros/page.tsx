import type { Metadata } from "next";
import { Suspense } from "react";
import Gate from "@/app/components/Gate";
import { PageSkeleton } from "@/app/components/ui";
import Members from "./view";

export const metadata: Metadata = { title: "Miembros" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Gate role="ADMIN">
        <Members />
      </Gate>
    </Suspense>
  );
}
