import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/app/components/ui";
import Register from "./view";

export const metadata: Metadata = { title: "Crear cuenta" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Register />
    </Suspense>
  );
}
