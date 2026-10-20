"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Header from "./components/Header";
import Split from "./components/Split";
import ProblemPane from "./components/ProblemPane";
import CodeEditor from "./components/CodeEditor";
import Console from "./components/Console";
import Button from "./components/Button";
import { PlayIcon, SendIcon, ListIcon } from "./components/icons";
import { createSubmission, pollSubmission, type SubmissionView } from "./lib/api";
import { saveSubmission } from "./lib/submissions";

const STARTER = `print("Hola GradeFlow")\n`;

function useIsNarrow() {
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => setNarrow(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return narrow;
}

export default function Home() {
  const narrow = useIsNarrow();
  const [code, setCode] = useState(STARTER);
  const [view, setView] = useState<SubmissionView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // "Ejecutar" y "Enviar" llaman al mismo endpoint; persist guarda en el historial.
  async function run(persist: boolean) {
    if (busy || !code.trim()) return;
    setBusy(true);
    setError(null);
    setView(null);
    try {
      const id = await createSubmission(code);
      const final = await pollSubmission(id, setView);
      if (persist) saveSubmission({ id, status: final.status, code, at: Date.now() });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error desconocido.");
    } finally {
      setBusy(false);
    }
  }

  const problem = <ProblemPane />;
  const editor = <CodeEditor value={code} onChange={setCode} onReset={() => setCode(STARTER)} />;
  const result = <Console view={view} error={error} busy={busy} />;

  return (
    <>
      <Header
        center="Asignación demo · Python"
        right={
          <>
            <Link
              href="/entregas"
              className="inline-flex h-8 items-center gap-1.5 rounded px-3 text-sm font-medium text-secondary transition-colors hover:text-primary"
            >
              <ListIcon width={15} height={15} />
              Entregas
            </Link>
            <Button variant="secondary" icon={<PlayIcon />} onClick={() => run(false)} disabled={busy}>
              Ejecutar
            </Button>
            <Button variant="primary" icon={<SendIcon />} onClick={() => run(true)} disabled={busy}>
              {busy ? "Enviando…" : "Enviar"}
            </Button>
          </>
        }
      />
      <main className={narrow ? "min-h-0 flex-1 overflow-y-auto" : "min-h-0 flex-1"}>
        {narrow ? (
          <div className="flex flex-col">
            <div className="h-[46vh] border-b border-line">{problem}</div>
            <div className="h-[52vh] border-b border-line">{editor}</div>
            <div className="h-[46vh]">{result}</div>
          </div>
        ) : (
          <Split
            dir="x"
            initial={40}
            min={25}
            max={60}
            a={problem}
            b={<Split dir="y" initial={68} min={30} max={85} a={editor} b={result} />}
          />
        )}
      </main>
    </>
  );
}
