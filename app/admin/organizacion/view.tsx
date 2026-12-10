"use client";
import { useEffect, useState } from "react";
import Button from "@/app/components/Button";
import { Confirm, CopyCode, Notice, Page, Pending, Title } from "@/app/components/ui";
import { api, type OrganizationDetails } from "@/app/lib/api";
import { message } from "@/app/lib/errors";
import { useGet } from "@/app/lib/hooks";
import { PLAN_LABEL } from "@/app/lib/plans";
import { WELCOME } from "@/app/registro-organizacion/view";
import { AdminNav } from "../nav";

const SECTION = "space-y-3 rounded border border-line bg-surface p-5";

/** A1: datos de la organización, enlace de acceso, uso del plan y código de docentes. */
export default function Organization() {
  const org = useGet<OrganizationDetails>("/organization");
  const [welcome] = useState(() => sessionStorage.getItem(WELCOME) === "1");
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => sessionStorage.removeItem(WELCOME), []);

  async function regenerate() {
    if (!org.data) return;
    setBusy(true);
    setError("");
    try {
      const { teacherCode } = await api<{ teacherCode: string }>("POST", "/organization/teacher-code");
      org.setData({ ...org.data, teacherCode });
      setAsking(false);
    } catch (err) {
      setError(message(err));
    }
    setBusy(false);
  }

  const o = org.data;
  const link = o ? `${window.location.origin}/o/${o.slug}/login` : "";
  const full = o ? o.courses >= o.maxCourses : false;

  return (
    <Page crumbs={[{ label: o?.name ?? "Organización" }]}>
      <AdminNav />
      {!o ? (
        <Pending error={org.error} retry={org.reload} />
      ) : (
        <>
          <Title sub={<span className="font-mono">{o.slug}</span>}>{o.name}</Title>
          {welcome && (
            <Notice tone="ok">
              Tu organización está lista. Comparte el enlace de acceso con tus docentes y estudiantes.
              {o.requestedPlan === "PRO" &&
                " Tu organización empieza en el plan Básico. Activaremos Pro cuando confirmemos el pago."}
            </Notice>
          )}

          <section className={SECTION} aria-labelledby="acceso">
            <h2 id="acceso" className="font-medium text-primary">
              Enlace de acceso
            </h2>
            <p className="text-sm text-secondary">
              Docentes y estudiantes entran y se registran desde aquí.
            </p>
            <CopyCode code={link} />
          </section>

          <section className={SECTION} aria-labelledby="plan">
            <h2 id="plan" className="font-medium text-primary">
              Plan {PLAN_LABEL[o.plan]}
            </h2>
            <div className="flex items-baseline justify-between text-sm text-secondary">
              <span>Cursos</span>
              <span className="font-mono text-primary">
                {o.courses} de {o.maxCourses}
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="Cursos usados"
              aria-valuemin={0}
              aria-valuemax={o.maxCourses}
              aria-valuenow={o.courses}
              className="h-1.5 overflow-hidden rounded-full bg-surface2"
            >
              <div
                className={`h-full ${full ? "bg-warn" : "bg-accent"}`}
                style={{ width: `${Math.min(100, (o.courses / o.maxCourses) * 100)}%` }}
              />
            </div>
            {full && <p className="text-sm text-warn">Llegaste al límite de cursos de tu plan.</p>}
            {o.requestedPlan && (
              <p className="text-sm text-secondary">
                Solicitaste el plan {PLAN_LABEL[o.requestedPlan]}; lo activaremos al confirmar el pago.
              </p>
            )}
          </section>

          <section className={SECTION} aria-labelledby="codigo">
            <h2 id="codigo" className="font-medium text-primary">
              Código de docentes
            </h2>
            <p className="text-sm text-secondary">
              Solo lo necesitan los docentes para registrarse. Los estudiantes se registran sin código.
            </p>
            {o.slug === "demo" && (
              <Notice tone="warn">
                Este código lo creó la migración y nadie lo ha repartido. Genera uno nuevo antes de compartirlo.
              </Notice>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <CopyCode code={o.teacherCode} />
              {!asking && <Button onClick={() => setAsking(true)}>Generar otro</Button>}
            </div>
            {asking && (
              <Confirm
                confirm={busy ? "Generando…" : "Generar otro"}
                busy={busy}
                onConfirm={regenerate}
                onCancel={() => setAsking(false)}
              >
                El código actual dejará de funcionar. Los docentes ya registrados no se ven afectados.
              </Confirm>
            )}
            {error && <Notice tone="err">{error}</Notice>}
          </section>
        </>
      )}
    </Page>
  );
}
