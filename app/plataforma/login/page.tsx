import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/app/components/ui";
import Login from "@/app/login/view";

export const metadata: Metadata = { title: "Acceso del propietario" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Login platform />
    </Suspense>
  );
}
