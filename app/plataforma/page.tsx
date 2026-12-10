import type { Metadata } from "next";
import { Suspense } from "react";
import Gate from "@/app/components/Gate";
import { PageSkeleton } from "@/app/components/ui";
import Summary from "./view";

export const metadata: Metadata = { title: "Panel del propietario" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Gate role="PLATFORM_ADMIN">
        <Summary />
      </Gate>
    </Suspense>
  );
}
