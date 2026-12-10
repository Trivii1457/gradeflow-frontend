// Única puerta al token. Vive en sessionStorage (docs/frontend-integration.md §2).
import { useSyncExternalStore } from "react";
import type { AuthResponse, Organization, Role, User } from "./api";

/** organization es null para el propietario; docentes y estudiantes no pueden volver a pedirla. */
export type Session = { token: string; user: User; organization: Organization | null };

const KEY = "gradeflow.session";
// Última organización y rol con que se entró. No es secreto: sobrevive a cerrar sesión.
const LAST_ORG = "gradeflow.lastOrg";
const LAST_ROLE = "gradeflow.lastRole";
const listeners = new Set<() => void>();
let cache: Session | null | undefined;

export const HOME: Record<Role, string> = {
  TEACHER: "/docente/cursos",
  STUDENT: "/estudiante/cursos",
  ADMIN: "/admin/organizacion",
  PLATFORM_ADMIN: "/plataforma",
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

export function startSession({ accessToken, user, organization }: AuthResponse) {
  cache = { token: accessToken, user, organization };
  try {
    sessionStorage.setItem(KEY, JSON.stringify(cache));
    if (organization) {
      localStorage.setItem(LAST_ORG, organization.slug);
      localStorage.setItem(LAST_ROLE, user.role);
    }
  } catch {
    /* sin almacenamiento, la sesión dura hasta recargar */
  }
  listeners.forEach((l) => l());
}

function read(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
export const lastOrg = () => read(LAST_ORG);
/** El último login en esta organización fue de su ADMIN (cambia el texto de «suspendida»). */
export const wasAdminOf = (slug: string) => read(LAST_ORG) === slug && read(LAST_ROLE) === "ADMIN";

/** undefined mientras se prerenderiza o hidrata. */
export const useLastOrg = () =>
  useSyncExternalStore<string | null | undefined>(() => () => {}, lastOrg, () => undefined);

// Recarga completa: Next conserva en memoria las últimas rutas visitadas y no deben
// quedar a la vista de quien entre después.
function leave(url: string) {
  cache = null;
  sessionStorage.removeItem(KEY);
  window.location.replace(url);
}

/** Login que corresponde: el del propietario o el de la organización (/login lleva a la última). */
export const loginUrl = (role?: Role) =>
  `${role === "PLATFORM_ADMIN" ? "/plataforma/login" : "/login"}?volver=${encodeURIComponent(
    window.location.pathname + window.location.search,
  )}`;

/** El servidor respondió 401: el token venció, no es válido o su organización está suspendida. */
export const expireSession = () => {
  const session = getSession();
  if (session) leave(`${loginUrl(session.user.role)}&sesion=terminada`);
};

export function logout() {
  const owner = getSession()?.user.role === "PLATFORM_ADMIN";
  sessionStorage.clear(); // también los borradores
  leave(owner ? "/plataforma/login" : "/login");
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** undefined mientras se prerenderiza o hidrata; null si no hay sesión. */
export const useSession = () =>
  useSyncExternalStore<Session | null | undefined>(subscribe, getSession, () => undefined);
