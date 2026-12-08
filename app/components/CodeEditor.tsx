"use client";
import { useId, useRef, useState, type ChangeEvent, type KeyboardEvent } from "react";
import Button from "./Button";
import { PlusIcon, ResetIcon, TrashIcon, UploadIcon } from "./icons";
import type { SourceFile } from "../lib/api";
import { readPyFiles } from "../lib/read-files";
import { LIMITS, type FileProblem } from "../lib/rules";

// Cambia el texto como si se tecleara: es la única forma de conservar el deshacer nativo.
const type = (text: string) => document.execCommand("insertText", false, text);

// shortcut: textarea con gutter de líneas, sin resaltado de sintaxis (evita una dependencia
// pesada). Subir a CodeMirror si se necesita resaltado o autocompletado.
export default function CodeEditor({
  files,
  problems,
  onChange,
  onReset,
}: {
  files: SourceFile[];
  problems: FileProblem[];
  onChange: (files: SourceFile[]) => void;
  /** Ausente si no hay cambios que descartar. */
  onReset?: () => void;
}) {
  const [selected, setSelected] = useState(0);
  const [warnings, setWarnings] = useState<string[]>([]);
  const gutter = useRef<HTMLDivElement>(null);
  const pathInput = useRef<HTMLInputElement>(null);
  const filesInput = useRef<HTMLInputElement>(null);
  const folderInput = useRef<HTMLInputElement>(null);
  const tabLeaves = useRef(false);
  const id = useId();

  const index = Math.min(selected, files.length - 1);
  const file = files[index];
  const badPath = problems.some((p) => p.file === index);

  const update = (patch: Partial<SourceFile>) =>
    onChange(files.map((f, i) => (i === index ? { ...f, ...patch } : f)));

  function add() {
    let n = 1;
    let path = "modulo.py";
    while (files.some((f) => f.path === path)) path = `modulo${++n}.py`;
    onChange([...files, { path, content: "" }]);
    setSelected(files.length);
    // Tras pintar el archivo nuevo, para que se pueda renombrar al instante.
    requestAnimationFrame(() => pathInput.current?.select());
  }

  function remove() {
    if (file.content.trim() && !window.confirm(`¿Eliminar ${file.path} y su contenido?`)) return;
    onChange(files.filter((_, i) => i !== index));
    setSelected(Math.max(0, index - 1));
  }

  async function upload(e: ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    const picked = Array.from(input.files ?? []);
    input.value = ""; // permite volver a elegir el mismo archivo
    const loaded = await readPyFiles(picked);
    const clash = loaded.files.filter((f) =>
      files.some((g) => g.path === f.path && g.content.trim() && g.content !== f.content),
    );
    if (
      clash.length &&
      !window.confirm(`¿Reemplazar lo que hay en ${clash.map((f) => f.path).join(", ")}?`)
    ) {
      return;
    }
    setWarnings(loaded.warnings);
    if (!loaded.files.length) return;
    const kept = files.filter((f) => !loaded.files.some((g) => g.path === f.path));
    onChange([...kept, ...loaded.files]);
    setSelected(kept.length);
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    // Esc y después Tab sale del editor: sin esto, el teclado quedaría atrapado.
    if (e.key === "Escape") {
      tabLeaves.current = true;
      return;
    }
    if (e.key === "Tab" && !e.shiftKey && !tabLeaves.current) {
      e.preventDefault();
      type("    ");
    }
    if (e.key === "Enter" && !e.nativeEvent.isComposing) {
      const before = file.content.slice(0, e.currentTarget.selectionStart);
      const line = before.slice(before.lastIndexOf("\n") + 1);
      const indent = line.match(/^ */)![0] + (line.trimEnd().endsWith(":") ? "    " : "");
      if (indent) {
        e.preventDefault();
        type(`\n${indent}`);
      }
    }
    if (e.key !== "Shift") tabLeaves.current = false;
  }

  return (
    <div className="flex h-[75vh] flex-col bg-surface md:h-full">
      <div className="flex h-10 shrink-0 items-stretch border-b border-line">
        <div role="group" aria-label="Archivos" className="flex min-w-0 items-stretch overflow-x-auto overflow-y-hidden">
          {files.map((f, i) => (
            <button
              key={i}
              type="button"
              aria-pressed={i === index}
              onClick={() => setSelected(i)}
              className={`flex shrink-0 items-center gap-2 border-r border-b-2 border-r-line px-3 font-mono text-xs transition-colors focus-visible:outline-offset-[-2px] ${
                i === index
                  ? "border-b-accent text-primary"
                  : "border-b-transparent text-secondary hover:text-primary"
              }`}
            >
              {f.path || "(sin nombre)"}
              {problems.some((p) => p.file === i) && (
                <span role="img" aria-label="Con errores" className="size-1.5 rounded-full bg-warn" />
              )}
            </button>
          ))}
        </div>
        <Button
          variant="ghost"
          className="my-auto px-2"
          icon={<PlusIcon />}
          onClick={add}
          disabled={files.length >= LIMITS.files}
          aria-label="Añadir archivo"
          title="Añadir archivo"
        />
      </div>

      <div className="flex shrink-0 flex-wrap items-center gap-x-1 gap-y-2 border-b border-line px-3 py-1.5">
        <input
          ref={pathInput}
          value={file.path}
          onChange={(e) => update({ path: e.target.value })}
          aria-label="Ruta del archivo"
          aria-invalid={badPath || undefined}
          aria-describedby={problems.length ? `${id}-problems` : undefined}
          spellCheck={false}
          autoCapitalize="off"
          className="h-7 min-w-32 flex-1 rounded border border-field bg-base px-2 font-mono text-xs text-primary aria-invalid:border-warn"
        />
        <Button
          variant="ghost"
          className="px-2"
          icon={<TrashIcon />}
          onClick={remove}
          disabled={files.length === 1}
          aria-label={`Eliminar ${file.path}`}
          title="Eliminar archivo"
        />
        <Button
          variant="ghost"
          className="px-2 text-xs"
          icon={<UploadIcon />}
          onClick={() => filesInput.current?.click()}
        >
          Subir archivos
        </Button>
        <Button
          variant="ghost"
          className="px-2 text-xs"
          icon={<UploadIcon />}
          onClick={() => folderInput.current?.click()}
        >
          Subir carpeta
        </Button>
        {onReset && (
          <Button variant="ghost" className="px-2 text-xs" icon={<ResetIcon />} onClick={onReset}>
            Descartar cambios
          </Button>
        )}
        <input ref={filesInput} type="file" accept=".py" multiple hidden onChange={upload} />
        {/* webkitdirectory no está en los tipos de React. */}
        <input ref={folderInput} type="file" {...{ webkitdirectory: "" }} hidden onChange={upload} />
      </div>

      <div className="flex min-h-0 flex-1 overflow-hidden font-mono text-[13px] leading-[1.6]">
        <div
          ref={gutter}
          aria-hidden
          className="shrink-0 overflow-hidden py-3 pr-3 pl-4 text-right text-gutter select-none"
        >
          {file.content.split("\n").map((_, i) => (
            <div key={i}>{i + 1}</div>
          ))}
          {/* Hueco de la barra horizontal del textarea, para no desalinear el final. */}
          <div className="h-4" />
        </div>
        <textarea
          key={index}
          value={file.content}
          onChange={(e) => update({ content: e.target.value })}
          onKeyDown={onKeyDown}
          onScroll={(e) => {
            if (gutter.current) gutter.current.scrollTop = e.currentTarget.scrollTop;
          }}
          wrap="off"
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          aria-label={`Código de ${file.path}`}
          aria-describedby={`${id}-keys`}
          placeholder="# Escribe tu solución en Python"
          className="min-w-0 flex-1 resize-none bg-transparent py-3 pr-3 text-primary placeholder:text-secondary focus-visible:outline-offset-[-2px]"
        />
      </div>

      {(problems.length > 0 || warnings.length > 0) && (
        <ul
          id={`${id}-problems`}
          role="status"
          className="max-h-32 shrink-0 space-y-1 overflow-auto border-t border-line bg-base px-4 py-2 text-xs"
        >
          {problems.map((p, i) => (
            <li key={`p${i}`} className="text-warn">
              {p.text}
            </li>
          ))}
          {warnings.map((w) => (
            <li key={w} className="text-secondary">
              {w}
            </li>
          ))}
        </ul>
      )}
      <p id={`${id}-keys`} className="shrink-0 border-t border-line px-4 py-1.5 text-xs text-secondary">
        Se ejecuta main.py. Tab indenta; pulsa Esc y luego Tab para salir del editor.
      </p>
    </div>
  );
}
