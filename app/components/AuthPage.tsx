"use client";
import { useEffect, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import CodeView from "./CodeView";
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
        <div className="px-5 py-12 lg:px-12">
          <div className="mx-auto max-w-sm space-y-6">
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-primary">{title}</h1>
              {sub && <div className="mt-1 text-sm text-secondary">{sub}</div>}
            </div>
            {children}
          </div>
        </div>
        <aside className="hidden min-h-0 flex-col border-l border-line bg-surface lg:flex">
          <p className="border-b border-line px-4 py-3 text-sm text-secondary">
            Ejemplo de reporte: cada observación aparece bajo la línea a la que se refiere.
          </p>
          <div className="min-h-0 flex-1">
            <CodeView {...SAMPLE} />
          </div>
        </aside>
      </main>
    </>
  );
}
