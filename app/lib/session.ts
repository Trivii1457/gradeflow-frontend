// Única puerta al token. Vive en sessionStorage (docs/frontend-integration.md §2).
import { useSyncExternalStore } from "react";
import type { Role, User } from "./api";

export type Session = { token: string; user: User };

const KEY = "gradeflow.session";
const listeners = new Set<() => void>();
let cache: Session | null | undefined;

// ADMIN no tiene pantallas: la portada le muestra el aviso.
export const HOME: Record<Role, string> = {
  TEACHER: "/docente/cursos",
  STUDENT: "/estudiante/cursos",
  ADMIN: "/",
};

export function getSession(): Session | null {
  if (cache === undefined) {
    try {
      cache = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as Session | null;
    } catch {
      cache = null;
    }
  }
  return cache;
}

export function startSession(session: Session) {
  cache = session;
  try {
    sessionStorage.setItem(KEY, JSON.stringify(session));
  } catch {
    /* sin almacenamiento, la sesión dura hasta recargar */
  }
  listeners.forEach((l) => l());
}

// Recarga completa: Next conserva en memoria las últimas rutas visitadas y no deben
// quedar a la vista de quien entre después.
function leave(url: string) {
  cache = null;
  sessionStorage.removeItem(KEY);
  window.location.replace(url);
}

export const loginUrl = () =>
  `/login?volver=${encodeURIComponent(window.location.pathname + window.location.search)}`;

/** El servidor respondió 401: el token venció o no es válido. */
export const expireSession = () => {
  if (getSession()) leave(`${loginUrl()}&sesion=terminada`);
};

export function logout() {
  sessionStorage.clear(); // también los borradores
  leave("/login");
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** undefined mientras se prerenderiza o hidrata; null si no hay sesión. */
export const useSession = () =>
  useSyncExternalStore<Session | null | undefined>(subscribe, getSession, () => undefined);
