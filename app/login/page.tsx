import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "../components/ui";
import Login from "./view";

export const metadata: Metadata = { title: "Iniciar sesión" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Login />
    </Suspense>
  );
}
