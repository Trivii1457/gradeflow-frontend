"use client";
import { useState } from "react";
import Button from "@/app/components/Button";
import { Notice, Page, Pending, Title } from "@/app/components/ui";
import { api, type OrganizationDetails, type Plan, type PlanInfo } from "@/app/lib/api";
import { message } from "@/app/lib/errors";
import { useGet } from "@/app/lib/hooks";
import { contact, FALLBACK_PLANS, PLAN_LABEL, price } from "@/app/lib/plans";
import { AdminNav } from "../nav";

/** A3: el ADMIN solicita un cambio de plan; el propietario lo aplica tras cobrar por fuera. */
export default function PlanView() {
  const org = useGet<OrganizationDetails>("/organization");
  const plans = useGet<PlanInfo[]>("/public/plans");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  // Pedir el plan que ya se tiene retira la solicitud.
  async function request(plan: Plan) {
    setBusy(true);
    setError("");
    try {
      org.setData(await api<OrganizationDetails>("PUT", "/organization/plan-request", { plan }));
    } catch (err) {
      setError(message(err));
    }
    setBusy(false);
  }

  const o = org.data;
  const email = contact();
  return (
    <Page crumbs={[{ label: "Plan" }]}>
      <AdminNav />
      <Title sub="El cambio se aplica cuando confirmemos el pago.">Plan</Title>
      {error && <Notice tone="err">{error}</Notice>}
      {!o ? (
        <Pending error={org.error} retry={org.reload} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {(plans.data ?? FALLBACK_PLANS).map((p) => {
            const current = o.plan === p.code;
            const requested = o.requestedPlan === p.code;
            return (
              <section
                key={p.code}
                className={`flex flex-col gap-3 rounded border p-5 ${current ? "border-accent bg-accent/5" : "border-line bg-surface"}`}
              >
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="text-lg font-semibold text-primary">{PLAN_LABEL[p.code]}</h2>
                  {current && <span className="text-xs text-accent">Plan actual</span>}
                  {requested && <span className="text-xs text-warn">Solicitado</span>}
                </div>
                <p className="text-sm text-secondary">
                  Hasta <span className="font-mono text-primary">{p.maxCourses}</span> cursos. Docentes y
                  estudiantes sin límite.
                </p>
                <p className="font-mono text-sm text-primary">{price(p.code)}</p>
                <div className="mt-auto pt-2">
                  {requested ? (
                    <Button onClick={() => request(o.plan)} disabled={busy}>
                      Cancelar solicitud
                    </Button>
                  ) : (
                    !current && (
                      <Button variant="primary" onClick={() => request(p.code)} disabled={busy}>
                        Solicitar {PLAN_LABEL[p.code]}
                      </Button>
                    )
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}
      <p className="text-sm text-secondary">
        GradeFlow no cobra en línea ni envía correos.{" "}
        {email ? (
          <>
            Para pagar o resolver dudas escribe a <a href={email.href} className="text-accent underline underline-offset-4">{email.label}</a>.
          </>
        ) : (
          "Contacta con GradeFlow para pagar o resolver dudas."
        )}
      </p>
    </Page>
  );
}
