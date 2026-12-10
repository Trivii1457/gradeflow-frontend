"use client";
import { useState } from "react";
import { Empty, Page, Pending, Tabs, Title } from "@/app/components/ui";
import type { Member } from "@/app/lib/api";
import { formatDate } from "@/app/lib/format";
import { useGet } from "@/app/lib/hooks";
import { AdminNav } from "../nav";

const TABS = [
  { id: "TEACHER", label: "Docentes", empty: "Todavía no hay docentes. Comparte el enlace de acceso y el código de docentes." },
  { id: "STUDENT", label: "Estudiantes", empty: "Todavía no hay estudiantes. Comparte el enlace de acceso." },
  { id: "ADMIN", label: "Administradores", empty: "No hay administradores." },
] as const;

/** A2: miembros por rol. Solo lectura: la API no da altas, bajas ni cambios de rol. */
export default function Members() {
  const [role, setRole] = useState<(typeof TABS)[number]["id"]>("TEACHER");
  const members = useGet<Member[]>(`/organization/members?role=${role}`);
  const tab = TABS.find((t) => t.id === role)!;

  return (
    <Page crumbs={[{ label: "Miembros" }]}>
      <AdminNav />
      <Title>Miembros</Title>
      <div className="-mx-4">
        <Tabs label="Rol" tabs={[...TABS]} value={role} onChange={setRole} />
      </div>
      {!members.data ? (
        <Pending error={members.error} retry={members.reload} />
      ) : members.data.length === 0 ? (
        <Empty title={tab.empty} />
      ) : (
        <ul className="divide-y divide-line rounded border border-line bg-surface">
          {members.data.map((m) => (
            <li key={m.id} className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-4 py-3">
              <div className="min-w-0">
                <p className="break-words text-primary">{m.fullName}</p>
                <p className="text-sm break-all text-secondary">{m.email}</p>
              </div>
              <p className="text-xs text-secondary">Desde el {formatDate(m.createdAt)}</p>
            </li>
          ))}
        </ul>
      )}
    </Page>
  );
}
