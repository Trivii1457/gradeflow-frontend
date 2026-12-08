// Historial de entregas de la sesión en localStorage.
// shortcut: Fase 1 no tiene endpoint para listar entregas; esto es historial local
// por navegador. Reemplazar por GET /submissions cuando exista.
import type { Status } from "./api";

export type SubmissionRecord = { id: string; status: Status; code: string; at: number };

const KEY = "gradeflow.submissions";

export function loadSubmissions(): SubmissionRecord[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function saveSubmission(rec: SubmissionRecord): void {
  try {
    const all = loadSubmissions().filter((r) => r.id !== rec.id);
    all.unshift(rec);
    localStorage.setItem(KEY, JSON.stringify(all.slice(0, 50)));
  } catch {
    /* almacenamiento no disponible (modo privado, etc.) */
  }
}
