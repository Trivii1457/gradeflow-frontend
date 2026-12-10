"use client";
import { useState, type ReactNode } from "react";
import Link from "next/link";
import { SAMPLE } from "./components/AuthPage";
import { ButtonLink } from "./components/Button";
import CodeView from "./components/CodeView";
import Dither from "./components/Dither";
import { LogoMark } from "./components/icons";
import type { PlanInfo } from "./lib/api";
import { useGet } from "./lib/hooks";
import { contact, FALLBACK_PLANS, PLAN_LABEL, price } from "./lib/plans";
import { HOME, useSession } from "./lib/session";

// Ilustraciones de líneas (1 px) de cada paso. Abstractas, en la geometría del producto.
const ART: ReactNode[] = [
  // Casos de prueba: filas de entrada y salida, y el arco de una comparación.
  <>
    <path d="M50 0v100M0 50h50" />
    {[62, 74, 86].map((y) => <path key={y} d={`M${50 - (100 - y)} ${y}H100`} />)}
    <path d="M0 100 50 50M100 0A50 50 0 0 0 50 50" />
    <path d="M70 18h22M70 26h14" />
  </>,
  // Entrega: archivos apilados que entran en diagonal.
  <>
    <path d="M10 30h40v60H10zM26 18h40v60M42 6h40v60" />
    <path d="M58 66 100 24M50 100A50 50 0 0 1 100 50" />
    <path d="M18 44h24M18 54h16M18 64h20" />
  </>,
  // Reporte: el arco de la nota, la aguja y una observación bajo una línea.
  <>
    <path d="M0 50A50 50 0 0 1 100 50M0 50h100M50 50 82 18" />
    <path d="M12 64h76M12 76h52M12 88h64" />
    <path d="M12 82h40" className="text-accent" />
  </>,
];

const STEPS = [
  {
    title: "El docente prepara la tarea",
    text: "Crea la tarea con casos de prueba (entrada y salida esperada) y una rúbrica.",
  },
  { title: "El estudiante entrega", text: "Sube sus archivos .py desde el navegador." },
  {
    title: "GradeFlow evalúa",
    text: "Ejecuta el código en un entorno aislado, una IA revisa la rúbrica y el estudiante recibe su nota con los casos que pasó y comentarios línea por línea. El docente ve todas las entregas.",
  },
];

const FAQ = [
  ["¿Qué lenguajes admite?", "Solo Python 3."],
  ["¿El código del estudiante corre aislado?", "Sí. Se ejecuta sin red y con límites de tiempo y memoria."],
  ["¿Qué pasa al llegar al límite de cursos?", "No se pueden crear más cursos hasta cambiar de plan. No se borra nada."],
  ["¿Cómo se paga?", "Fuera de la plataforma: escríbenos y activamos el plan al confirmar el pago."],
];

const SECTIONS = [
  { href: "#como", label: "Cómo funciona" },
  { href: "#planes", label: "Planes" },
  { href: "#preguntas", label: "Preguntas" },
];

const H2 = "font-mono text-3xl tracking-tight text-primary sm:text-4xl";
const NAV_LINK = "font-mono text-xs tracking-wider text-secondary uppercase transition-colors hover:text-primary";

/** Barra superior que, al bajar, se recoge en una píldora flotante. */
function Nav({ compact, enter }: { compact: boolean; enter: { href: string; label: string } }) {
  return (
    <nav
      aria-label="Principal"
      className={`absolute z-10 flex items-center transition-all duration-300 ${
        compact
          ? "top-3 left-1/2 h-11 -translate-x-1/2 gap-5 rounded-full border border-line bg-surface/75 px-4 backdrop-blur-md"
          : "inset-x-0 top-0 h-16 gap-6 px-5 sm:px-8"
      }`}
    >
      <Link href="/" className="flex shrink-0 items-center gap-2" aria-label="GradeFlow, inicio">
        <LogoMark />
        {!compact && (
          <span className="font-mono text-sm font-semibold tracking-tight text-primary">
            grade<span className="text-accent">flow</span>
          </span>
        )}
      </Link>
      <div className={`flex items-center gap-5 ${compact ? "" : "ml-auto"}`}>
        {SECTIONS.map((s) => (
          <a key={s.href} href={s.href} className={`hidden sm:inline ${NAV_LINK}`}>
            {s.label}
          </a>
        ))}
        <Link href={enter.href} className={`${NAV_LINK} text-primary`}>
          {enter.label}
        </Link>
      </div>
    </nav>
  );
}

/** Página pública de venta (docs §11). Su única llamada es GET /public/plans. */
export default function Landing() {
  const session = useSession();
  // Si la API no responde, las tarjetas se pintan con los valores de respaldo.
  const plans = useGet<PlanInfo[]>("/public/plans").data ?? FALLBACK_PLANS;
  const email = contact();
  const [compact, setCompact] = useState(false);
  const enter = session
    ? { href: HOME[session.user.role], label: "Ir a GradeFlow" }
    : { href: "/login", label: "Ya tengo cuenta" };

  return (
    <div className="relative min-h-0 flex-1">
      <Nav compact={compact} enter={enter} />
      <main
        className="h-full overflow-auto scroll-smooth"
        onScroll={(e) => setCompact(e.currentTarget.scrollTop > 48)}
      >
        <section className="relative flex min-h-[100svh] items-center overflow-hidden">
          <Dither />
          <div className="absolute inset-0 bg-linear-to-r from-base/85 via-base/40 to-transparent sm:from-base/70 sm:via-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-linear-to-b from-transparent to-base" />
          <div className="relative mx-auto w-full max-w-6xl px-5 py-28 sm:px-8">
            <h1 className="font-mono text-[clamp(1.9rem,7.2vw,6.5rem)] leading-[0.95] font-light tracking-tight uppercase">
              <span className="rise block text-primary">Tareas de Python</span>
              <span className="rise block text-secondary/70" style={{ animationDelay: "120ms" }}>
                calificadas
              </span>
              <span className="rise block pl-[3ch] text-primary/85" style={{ animationDelay: "240ms" }}>
                en minutos
              </span>
            </h1>
            <div className="rise mt-10 max-w-xl space-y-7" style={{ animationDelay: "420ms" }}>
              <p className="text-lg text-secondary">
                GradeFlow califica automáticamente las tareas de programación en Python de tus estudiantes:
                nota de 0 a 5 y comentarios sobre su código en minutos.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <ButtonLink href="/registro-organizacion?plan=BASIC" variant="primary" className="h-11 px-5">
                  Crear mi organización
                </ButtonLink>
                <ButtonLink href={enter.href} className="h-11 border-primary/30 bg-base/60 px-5 text-primary backdrop-blur">
                  {enter.label}
                </ButtonLink>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
          <p className="max-w-4xl font-mono text-xl leading-relaxed text-primary/85 sm:text-2xl">
            <strong className="font-semibold text-primary">GradeFlow</strong> ejecuta el código de cada estudiante
            en un entorno aislado, lo prueba con tus casos y una IA revisa la rúbrica. Cada estudiante recibe su
            nota con comentarios sobre líneas concretas de su código. Tú ves todas las entregas del curso.
          </p>
        </section>

        <section id="como" className="mx-auto max-w-6xl scroll-mt-20 space-y-10 px-5 py-16 sm:px-8">
          <h2 className={H2}>Cómo funciona</h2>
          <ol className="grid gap-10 md:grid-cols-3 md:gap-8">
            {STEPS.map((step, i) => (
              <li key={step.title} className="space-y-4">
                <svg
                  viewBox="0 0 100 100"
                  aria-hidden
                  className="aspect-square w-full border border-primary/80 bg-surface text-primary [&_path]:[vector-effect:non-scaling-stroke]"
                  fill="none"
                  stroke="currentColor"
                >
                  {ART[i]}
                </svg>
                <h3 className="font-mono text-sm font-semibold text-primary">
                  <span className="mr-2 text-accent">{i + 1}</span>
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed text-secondary">{step.text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mx-auto max-w-6xl space-y-6 px-5 py-16 sm:px-8" aria-labelledby="reporte">
          <h2 id="reporte" className={H2}>
            El reporte
          </h2>
          <figure className="space-y-4">
            <div className="flex h-[26rem] flex-col overflow-hidden rounded border border-line bg-surface">
              <CodeView {...SAMPLE} />
            </div>
            <figcaption className="max-w-2xl space-y-1">
              <p className="font-mono text-sm font-semibold text-primary">Cada observación, bajo su línea</p>
              <p className="text-sm text-secondary">
                El estudiante ve qué casos pasó, el puntaje de cada criterio y los comentarios de la IA justo debajo
                del código al que se refieren.
              </p>
            </figcaption>
          </figure>
        </section>

        <section id="planes" className="mx-auto max-w-6xl scroll-mt-20 space-y-10 px-5 py-16 sm:px-8">
          <h2 className={H2}>Planes</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {plans.map((p) => (
              <div key={p.code} className="flex flex-col gap-6 rounded border border-line bg-surface p-7">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="font-mono text-2xl font-light tracking-tight text-primary uppercase">
                    {PLAN_LABEL[p.code]}
                  </h3>
                  <span className="font-mono text-lg text-primary">{price(p.code)}</span>
                </div>
                <ul className="space-y-2 border-t border-line pt-5 text-sm text-secondary">
                  <li>
                    Hasta <span className="font-mono text-primary">{p.maxCourses}</span> cursos
                  </li>
                  <li>Docentes y estudiantes sin límite</li>
                  <li>Casos de prueba, rúbrica con IA y comentarios línea por línea</li>
                </ul>
                {p.code === "PRO" && (
                  <p className="-mt-2 text-xs text-secondary">Empiezas en Básico y activamos Pro al confirmar el pago.</p>
                )}
                <div className="mt-auto">
                  <ButtonLink
                    href={`/registro-organizacion?plan=${p.code}`}
                    variant={p.code === "PRO" ? "primary" : "secondary"}
                    className="h-10 px-4"
                  >
                    Empezar con {PLAN_LABEL[p.code]}
                  </ButtonLink>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="preguntas" className="mx-auto max-w-6xl scroll-mt-20 space-y-8 px-5 py-16 sm:px-8">
          <h2 className={H2}>Preguntas frecuentes</h2>
          <div className="max-w-3xl divide-y divide-line border-y border-line">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-mono text-sm text-primary">
                  {q}
                  <span aria-hidden className="text-lg text-gutter transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-2 text-sm text-secondary">{a}</p>
              </details>
            ))}
          </div>
        </section>

        <footer className="mt-12 border-t border-line">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 font-mono text-sm text-secondary sm:px-8">
            <span className="flex items-center gap-2">
              <LogoMark />
              GradeFlow
            </span>
            {email && (
              <span>
                Pagos y dudas:{" "}
                <a href={email.href} className="text-accent underline underline-offset-4">
                  {email.label}
                </a>
              </span>
            )}
            <Link href={enter.href} className="text-primary underline underline-offset-4">
              {enter.label}
            </Link>
          </div>
        </footer>
      </main>
    </div>
  );
}
