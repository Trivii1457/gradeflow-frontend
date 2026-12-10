"use client";
import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Button from "@/app/components/Button";
import { Tag } from "@/app/components/StatusBadge";
import { Confirm, Empty, Notice, Page, Pending, Tabs, Title } from "@/app/components/ui";
import { api, type OrganizationRow, type Plan } from "@/app/lib/api";
import { ApiError, message } from "@/app/lib/errors";
import { formatDate } from "@/app/lib/format";
import { useGet } from "@/app/lib/hooks";
import { PLAN_LABEL } from "@/app/lib/plans";
import { PlatformNav } from "../nav";

const FILTERS = [
  { id: "todas", label: "Todas", keep: () => true },
  { id: "pendientes", label: "Con solicitud pendiente", keep: (o: OrganizationRow) => !!o.requestedPlan },
  { id: "suspendidas", label: "Suspendidas", keep: (o: OrganizationRow) => !o.active },
] as const;
type Filter = (typeof FILTERS)[number]["id"];

function Row({ org, onChange }: { org: OrganizationRow; onChange: (row: OrganizationRow | null) => void }) {
  const [suspending, setSuspending] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const other: Plan = org.plan === "PRO" ? "BASIC" : "PRO";
  const target = org.requestedPlan ?? other;

  async function put(path: string, body: unknown) {
    setBusy(true);
    setError("");
    try {
      onChange(await api<OrganizationRow>("PUT", `/platform/organizations/${org.id}/${path}`, body));
      setSuspending(false);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return onChange(null); // ya no existe: recarga
      setError(message(err));
    }
    setBusy(false);
  }

  return (
    <li className="space-y-3 px-4 py-4">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
        <div className="min-w-0">
          <p className="font-medium break-words text-primary">{org.name}</p>
          <p className="font-mono text-xs text-secondary">{org.slug}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Tag tone="neutral">{PLAN_LABEL[org.plan]}</Tag>
          {org.requestedPlan && <Tag tone="run">pide {PLAN_LABEL[org.requestedPlan]}</Tag>}
          {org.active ? <Tag tone="ok">Activa</Tag> : <Tag tone="warn">Suspendida</Tag>}
        </div>
      </div>
      <p className="text-sm text-secondary">
        <span className="font-mono text-primary">{org.admins}</span> admin ·{" "}
        <span className="font-mono text-primary">{org.teachers}</span> docentes ·{" "}
        <span className="font-mono text-primary">{org.students}</span> estudiantes ·{" "}
        <span className="font-mono text-primary">{org.courses}</span> cursos ·{" "}
        <span className="font-mono text-primary">{org.submissions}</span> entregas · alta el{" "}
        {formatDate(org.createdAt)}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button
          variant={org.requestedPlan ? "primary" : "secondary"}
          disabled={busy}
          onClick={() => put("plan", { plan: target })}
        >
          Aplicar {PLAN_LABEL[target]}
        </Button>
        {org.active ? (
          !suspending && (
            <Button variant="ghost" disabled={busy} onClick={() => setSuspending(true)}>
              Suspender
            </Button>
          )
        ) : (
          <Button disabled={busy} onClick={() => put("active", { active: true })}>
            Reactivar
          </Button>
        )}
      </div>
      {suspending && (
        <Confirm
          confirm={busy ? "Suspendiendo…" : "Suspender"}
          busy={busy}
          onConfirm={() => put("active", { active: false })}
          onCancel={() => setSuspending(false)}
        >
          Sus usuarios no podrán entrar hasta que la reactives y sus entregas pendientes no se evaluarán
          (quedarán como fallidas y se pueden reencolar después). No se borra nada.
        </Confirm>
      )}
      {error && <Notice tone="err">{error}</Notice>}
    </li>
  );
}

/** P2: todas las organizaciones; filtros en el cliente; aplicar plan y suspender o reactivar. */
export default function Organizations() {
  const orgs = useGet<OrganizationRow[]>("/platform/organizations");
  const params = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const filter = FILTERS.find((f) => f.id === params.get("filtro")) ?? FILTERS[0];
  const shown = orgs.data?.filter(filter.keep);

  function replace(id: string, row: OrganizationRow | null) {
    if (!row || !orgs.data) return orgs.reload();
    orgs.setData(orgs.data.map((o) => (o.id === id ? row : o)));
  }

  return (
    <Page crumbs={[{ label: "Organizaciones" }]}>
      <PlatformNav />
      <Title>Organizaciones</Title>
      <div className="-mx-4">
        <Tabs<Filter>
          label="Filtro"
          tabs={FILTERS.map(({ id, label }) => ({ id, label }))}
          value={filter.id}
          onChange={(id) => router.replace(id === "todas" ? path : `${path}?filtro=${id}`)}
        />
      </div>
      {!shown ? (
        <Pending error={orgs.error} retry={orgs.reload} />
      ) : shown.length === 0 ? (
        <Empty title={orgs.data?.length ? "Ninguna organización cumple este filtro." : "Todavía no hay organizaciones."} />
      ) : (
        <ul className="divide-y divide-line rounded border border-line bg-surface">
          {shown.map((o) => (
            <Row key={o.id} org={o} onChange={(row) => replace(o.id, row)} />
          ))}
        </ul>
      )}
    </Page>
  );
}
