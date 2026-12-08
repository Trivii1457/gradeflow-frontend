"use client";
import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { PageSkeleton } from "./ui";
import { api, type Role } from "../lib/api";
import { loginUrl, useSession } from "../lib/session";

let checked = false; // el token guardado se comprueba una vez, al arrancar la app

/** Solo deja pasar al rol indicado. El permiso real lo decide siempre el servidor. */
export default function Gate({ role, children }: { role: Role; children: ReactNode }) {
  const session = useSession();
  const router = useRouter();
  const allowed = session?.user.role === role;

  useEffect(() => {
    if (session === undefined) return;
    if (session === null) router.replace(loginUrl());
    else if (!allowed) router.replace("/");
    else if (!checked) {
      checked = true;
      api("GET", "/me").catch(() => {}); // un 401 lo resuelve el cliente de la API
    }
  }, [session, allowed, router]);

  return allowed ? children : <PageSkeleton />;
}
