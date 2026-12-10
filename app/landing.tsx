"use client";
import Link from "next/link";
import { SAMPLE } from "./components/AuthPage";
import { ButtonLink } from "./components/Button";
import CodeView from "./components/CodeView";
import Header from "./components/Header";
import type { PlanInfo } from "./lib/api";
import { useGet } from "./lib/hooks";
import { contact, FALLBACK_PLANS, PLAN_LABEL, price } from "./lib/plans";
import { HOME, useSession } from "./lib/session";

const STEPS = [
  "El docente crea la tarea con casos de prueba (entrada y salida esperada) y una rúbrica.",
  "El estudiante entrega sus archivos .py desde el navegador.",
  "GradeFlow ejecuta el código en un entorno aislado, una IA revisa la rúbrica y el estudiante recibe su nota con los casos que pasó y comentarios línea por línea. El docente ve todas las entregas.",
];

const FAQ = [
  ["¿Qué lenguajes admite?", "Solo Python 3."],
  [
    "¿El código del estudiante corre aislado?",
    "Sí. Se ejecuta sin red y con límites de tiempo y memoria.",
  ],
  [
    "¿Qué pasa al llegar al límite de cursos?",
    "No se pueden crear más cursos hasta cambiar de plan. No se borra nada.",
  ],
  ["¿Cómo se paga?", "Fuera de la plataforma: escríbenos y activamos el plan al confirmar el pago."],
];

const LINK = "text-accent underline underline-offset-4";
const H2 = "text-lg font-semibold tracking-tight text-primary";

/** Página pública de venta (docs §11). Su única llamada es GET /public/plans. */
export default function Landing() {
  const session = useSession();
  // Si la API no responde, las tarjetas se pintan con los valores de respaldo.
  const plans = useGet<PlanInfo[]>("/public/plans").data ?? FALLBACK_PLANS;
  const email = contact();
  const enter = session ? (
    <ButtonLink href={HOME[session.user.role]}>Ir a GradeFlow</ButtonLink>
  ) : (
    <ButtonLink href="/login">Ya tengo cuenta</ButtonLink>
  );

  return (
    <>
      <Header right={!session && enter} />
      <main className="min-h-0 flex-1 overflow-auto">
        <section className="border-b border-line">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:py-20">
            <div className="space-y-6">
              <h1 className="text-3xl leading-tight font-semibold tracking-tight text-balance text-primary sm:text-4xl">
                GradeFlow califica automáticamente las tareas de programación en Python de tus estudiantes.
              </h1>
              <p className="max-w-prose text-secondary">
                Nota de 0 a 5 y comentarios sobre su código en minutos.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <ButtonLink href="/registro-organizacion?plan=BASIC" variant="primary" className="h-10 px-4">
                  Crear mi organización
                </ButtonLink>
                {enter}
              </div>
            </div>
            <figure className="flex h-96 min-w-0 flex-col overflow-hidden rounded border border-line bg-surface">
              <figcaption className="border-b border-line px-4 py-2.5 text-sm text-secondary">
                Así recibe el estudiante cada observación: bajo la línea a la que se refiere.
              </figcaption>
              <div className="min-h-0 flex-1">
                <CodeView {...SAMPLE} />
              </div>
            </figure>
          </div>
        </section>

        <section className="mx-auto max-w-6xl space-y-6 px-5 py-14" aria-labelledby="como">
          <h2 id="como" className={H2}>
            Cómo funciona
          </h2>
          <ol className="grid gap-px overflow-hidden rounded border border-line bg-line md:grid-cols-3">
            {STEPS.map((step, i) => (
              <li key={i} className="space-y-2 bg-base p-5">
                <span className="font-mono text-sm text-accent">{i + 1}</span>
                <p className="text-sm text-primary">{step}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="border-y border-line bg-surface" aria-labelledby="planes">
          <div className="mx-auto max-w-6xl space-y-6 px-5 py-14">
            <h2 id="planes" className={H2}>
              Planes
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {plans.map((p) => (
                <div key={p.code} className="flex flex-col gap-4 rounded border border-line bg-base p-6">
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className="text-xl font-semibold text-primary">{PLAN_LABEL[p.code]}</h3>
                    <span className="font-mono text-sm text-primary">{price(p.code)}</span>
                  </div>
                  <ul className="space-y-1.5 text-sm text-secondary">
                    <li>
                      Hasta <span className="font-mono text-primary">{p.maxCourses}</span> cursos
                    </li>
                    <li>Docentes y estudiantes sin límite</li>
                    <li>Casos de prueba, rúbrica con IA y comentarios línea por línea</li>
                  </ul>
                  <div className="mt-auto space-y-2 pt-2">
                    <ButtonLink
                      href={`/registro-organizacion?plan=${p.code}`}
                      variant={p.code === "PRO" ? "primary" : "secondary"}
                    >
                      Empezar con {PLAN_LABEL[p.code]}
                    </ButtonLink>
                    {p.code === "PRO" && (
                      <p className="text-xs text-secondary">
                        Empiezas en Básico y activamos Pro al confirmar el pago.
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-3xl space-y-4 px-5 py-14" aria-labelledby="preguntas">
          <h2 id="preguntas" className={H2}>
            Preguntas frecuentes
          </h2>
          <div className="divide-y divide-line border-y border-line">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group py-3">
                <summary className="cursor-pointer text-primary marker:text-gutter">{q}</summary>
                <p className="mt-2 text-sm text-secondary">{a}</p>
              </details>
            ))}
          </div>
        </section>

        <footer className="border-t border-line">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-6 text-sm text-secondary">
            <p>
              {email ? (
                <>
                  Pagos y dudas: <a href={email.href} className="text-accent underline underline-offset-4">{email.label}</a>
                </>
              ) : (
                "GradeFlow"
              )}
            </p>
            <Link href="/login" className={LINK}>
              Ya tengo cuenta
            </Link>
          </div>
        </footer>
      </main>
    </>
  );
}
