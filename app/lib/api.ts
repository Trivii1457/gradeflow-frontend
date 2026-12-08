// Cliente de la API de GradeFlow (Fase 1). Contrato: docs/frontend-integration.md.
// Llamadas relativas a /api/v1 (next.config.ts las reescribe a localhost:8080).

export const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "/api/v1";
export const DEMO_ASSIGNMENT = "11111111-1111-1111-1111-111111111111";

export type Status = "QUEUED" | "RUNNING" | "COMPILED" | "COMPILE_ERROR" | "FAILED";
export const FINAL: Status[] = ["COMPILED", "COMPILE_ERROR", "FAILED"];

export type Result = {
  exitCode: number;
  stdout: string;
  stderr: string;
  durationMilliseconds: number;
} | null;

export type SubmissionView = { submissionId: string; status: Status; result: Result };

export const STATUS_META: Record<
  Status,
  { label: string; tone: "run" | "ok" | "warn" | "err" }
> = {
  QUEUED: { label: "En cola", tone: "run" },
  RUNNING: { label: "Ejecutando", tone: "run" },
  COMPILED: { label: "Compilado", tone: "ok" },
  COMPILE_ERROR: { label: "Error de compilación", tone: "warn" },
  FAILED: { label: "Fallo del sistema", tone: "err" },
};

async function errMessage(res: Response): Promise<string> {
  const body = await res.json().catch(() => null);
  return body?.error ?? res.statusText ?? `HTTP ${res.status}`;
}

export async function createSubmission(sourceCode: string): Promise<string> {
  const res = await fetch(`${API_BASE}/assignments/${DEMO_ASSIGNMENT}/submissions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sourceCode }),
  });
  if (!res.ok) throw new Error(await errMessage(res));
  return (await res.json()).submissionId as string;
}

export async function getSubmission(id: string): Promise<SubmissionView> {
  const res = await fetch(`${API_BASE}/submissions/${id}`);
  if (!res.ok) throw new Error(await errMessage(res));
  return res.json();
}

// Polling cada 1.2s hasta un estado final (~36s de tope), notificando cada estado.
export async function pollSubmission(
  id: string,
  onUpdate?: (v: SubmissionView) => void,
  tries = 30,
): Promise<SubmissionView> {
  for (let i = 0; i < tries; i++) {
    const view = await getSubmission(id);
    onUpdate?.(view);
    if (FINAL.includes(view.status)) return view;
    await new Promise((r) => setTimeout(r, 1200));
  }
  throw new Error("Tiempo de espera agotado esperando el resultado.");
}
