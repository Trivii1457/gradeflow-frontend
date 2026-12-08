"use client";
import { useState } from "react";
import { Tag, type Tone } from "./StatusBadge";
import { Tabs } from "./ui";
import type { Annotation } from "../lib/api";
import { mainFirst } from "../lib/rules";

const CATEGORY: Record<string, { label: string; tone: Tone }> = {
  LOGIC_ERROR: { label: "Error de lógica", tone: "warn" },
  SECURITY: { label: "Seguridad", tone: "warn" },
  PERFORMANCE: { label: "Rendimiento", tone: "neutral" },
  STYLE: { label: "Estilo", tone: "neutral" },
};

function Note({ note }: { note: Annotation }) {
  const category = CATEGORY[note.category] ?? { label: note.category, tone: "neutral" };
  return (
    <div className="flex flex-wrap items-start gap-x-3 gap-y-1.5 font-sans text-sm whitespace-normal">
      <Tag tone={category.tone}>{category.label}</Tag>
      <p className="min-w-0 flex-1 basis-60 break-words text-primary">{note.suggestion}</p>
    </div>
  );
}

/** Archivos entregados, con las observaciones de la IA bajo la línea a la que apuntan. */
export default function CodeView({
  files,
  annotations = [],
}: {
  files: Record<string, string>;
  annotations?: Annotation[];
}) {
  const paths = Object.keys(files).sort(mainFirst);
  const linesOf = (path: string) => (Object.hasOwn(files, path) ? files[path].split("\n") : []);
  const loose = annotations.filter((a) => a.line < 1 || a.line > linesOf(a.file).length);
  const placed = annotations.filter((a) => !loose.includes(a));

  const [picked, setPicked] = useState<string | null>(null);
  const path = picked !== null && paths.includes(picked) ? picked : paths[0];
  const notes = placed.filter((a) => a.file === path);

  return (
    <div className="flex flex-col bg-surface md:h-full">
      <Tabs
        label="Archivos entregados"
        value={path}
        onChange={setPicked}
        tabs={paths.map((p) => {
          const count = placed.filter((a) => a.file === p).length;
          return {
            id: p,
            label: (
              <span className="font-mono text-xs">
                {p}
                {count > 0 && (
                  <span className="ml-2 text-accent" aria-label={`, ${count} observaciones`}>
                    {count}
                  </span>
                )}
              </span>
            ),
          };
        })}
      />
      <div
        role="tabpanel"
        tabIndex={0}
        aria-label={path}
        className="@container min-h-0 flex-1 overflow-auto py-3 font-mono text-[13px] leading-[1.6] focus-visible:outline-offset-[-2px]"
      >
        <ol className="w-max min-w-full">
          {linesOf(path).map((text, i) => {
            const here = notes.filter((a) => a.line === i + 1);
            return (
              <li key={i}>
                <div className={`flex pr-4 ${here.length ? "bg-accent/10" : ""}`}>
                  <span
                    className={`w-14 shrink-0 border-l-2 pr-3 text-right select-none ${
                      here.length ? "border-accent text-primary" : "border-transparent text-gutter"
                    }`}
                  >
                    {i + 1}
                  </span>
                  <code className="whitespace-pre text-primary">{text || " "}</code>
                </div>
                {here.length > 0 && (
                  // Fijo a la vista aunque el código se desplace en horizontal.
                  <div className="sticky left-0 w-[100cqw] space-y-3 border-y border-l-2 border-line border-l-accent bg-base py-3 pr-4 pl-14">
                    {here.map((a, j) => (
                      <Note key={j} note={a} />
                    ))}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </div>
      {loose.length > 0 && (
        <div className="max-h-60 shrink-0 space-y-3 overflow-auto border-t border-line bg-base px-4 py-3">
          <h2 className="text-sm font-medium text-primary">Otras observaciones</h2>
          {loose.map((a, i) => (
            <div key={i} className="space-y-1">
              <code className="font-mono text-xs break-all text-secondary">
                {a.file}:{a.line} {a.snippet}
              </code>
              <Note note={a} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
