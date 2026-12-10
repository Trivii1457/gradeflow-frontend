import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/app/components/ui";
import OrganizationSignup from "./view";

export const metadata: Metadata = { title: "Crear organización" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <OrganizationSignup />
    </Suspense>
  );
}
