"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Button from "./components/Button";
import { Empty, Page, PageSkeleton } from "./components/ui";
import { HOME, logout, useSession } from "./lib/session";

export default function Home() {
  const session = useSession();
  const router = useRouter();
  const admin = session?.user.role === "ADMIN";

  useEffect(() => {
    if (session === undefined || admin) return;
    router.replace(session ? HOME[session.user.role] : "/login");
  }, [session, admin, router]);

  if (!admin) return <PageSkeleton />;
  return (
    <Page>
      <Empty title="Esta cuenta no tiene pantallas en esta versión.">
        <Button onClick={logout}>Cerrar sesión</Button>
      </Empty>
    </Page>
  );
}
