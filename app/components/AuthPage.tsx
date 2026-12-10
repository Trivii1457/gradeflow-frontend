"use client";
import { useEffect, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import CodeView from "./CodeView";
import Dither from "./Dither";
import Header from "./Header";
import { safeReturn } from "../lib/rules";
import { HOME, useSession } from "../lib/session";

/** Reporte de ejemplo: también lo muestra la página de venta. */
export const SAMPLE = {
  files: {
    "main.py": "from utils import sumar\n\na = int(input())\nb = int(input())\nprint(sumar(a, b))\n",
    "utils.py": "def sumar(a, b):\n    return (a + b) & 0x7FFFFFFF\n",
  },
  annotations: [
    {
      file: "main.py",
      line: 3,
      category: "STYLE",
      snippet: "a = int(input())",
      suggestion: "Usa nombres que digan qué representan, por ejemplo primer_sumando.",
    },
    {
      file: "utils.py",
      line: 2,
      category: "LOGIC_ERROR",
      snippet: "return (a + b) & 0x7FFFFFFF",
      suggestion:
        "La máscara de 31 bits recorta resultados grandes. Python no desborda enteros, así que no la necesitas.",
    },
  ],
};

/** Marco de login y registro. Con sesión abierta, sigue hacia la pantalla pedida. */
export default function AuthPage({
  title,
  sub,
  children,
}: {
  title: string;
  sub?: ReactNode;
  children: ReactNode;
}) {
  const session = useSession();
  const router = useRouter();
  const back = useSearchParams().get("volver");

  useEffect(() => {
    if (session) router.replace(safeReturn(back, HOME[session.user.role]));
  }, [session, back, router]);

  return (
    <>
      <Header />
      <main className="grid min-h-0 flex-1 overflow-auto lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="flex px-5 py-12 lg:items-center lg:px-12">
          <div className="mx-auto w-full max-w-sm space-y-6">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-primary">{title}</h1>
              {sub && <div className="mt-1 text-sm text-secondary">{sub}</div>}
            </div>
            {children}
          </div>
        </div>
        <aside className="relative hidden min-h-0 flex-col justify-between gap-10 overflow-hidden border-l border-line p-10 lg:flex xl:p-14">
          <Dither />
          <div className="absolute inset-0 bg-linear-to-t from-base via-base/40 to-transparent" />
          <p
            aria-hidden
            className="relative font-mono text-[clamp(2.5rem,4.6vw,4.75rem)] leading-[0.95] font-light tracking-tight uppercase"
          >
            <span className="rise block text-primary">Escribe</span>
            <span className="rise block text-secondary/70" style={{ animationDelay: "120ms" }}>
              Entrega
            </span>
            <span className="rise block pl-[2ch] text-primary/85" style={{ animationDelay: "240ms" }}>
              Aprende
            </span>
          </p>
          <figure className="relative flex h-80 flex-col overflow-hidden rounded border border-line bg-base/85 backdrop-blur-sm">
            <figcaption className="border-b border-line px-4 py-2.5 font-mono text-xs text-secondary">
              Ejemplo de reporte: cada observación aparece bajo la línea a la que se refiere.
            </figcaption>
            <div className="min-h-0 flex-1">
              <CodeView {...SAMPLE} />
            </div>
          </figure>
        </aside>
      </main>
    </>
  );
}
