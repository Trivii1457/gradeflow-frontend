// Reglas del backend replicadas en el cliente (docs/frontend-integration.md §3 a §6).
// Sin imports en tiempo de ejecución: rules.test.ts las ejecuta directamente con node.
import type { Criterion, SourceFile, Status, TestCase } from "./api";
import type { Errors } from "./errors";

export const LIMITS = {
  files: 20,
  totalBytes: 262144,
  path: 200,
  cases: 20,
  criteria: 10,
  name: 255,
  text: 16384,
};

const PATH_RE = /^[A-Za-z_]\w*(\/[A-Za-z_]\w*)*\.py$/;

export const bytes = (s: string) => new TextEncoder().encode(s).length;

// Con /u, la clase solo casa un sustituto UTF-16 sin pareja.
const hasBadChars = (s: string) => s.includes("\u0000") || /[\uD800-\uDFFF]/u.test(s);

/** `file` es el índice del archivo afectado, o null si el problema es del conjunto. */
export type FileProblem = { file: number | null; text: string };

export function validateFiles(files: SourceFile[]): FileProblem[] {
  if (files.length < 1 || files.length > LIMITS.files) {
    return [{ file: null, text: `Entrega entre 1 y ${LIMITS.files} archivos.` }];
  }
  const problems: FileProblem[] = [];
  const seen = new Set<string>();
  let total = 0;
  files.forEach(({ path, content }, file) => {
    total += bytes(content);
    if (path.length > LIMITS.path || !PATH_RE.test(path)) {
      problems.push({
        file,
        text: `Ruta no válida: "${path}". Usa letras, números y _, sin empezar por número, con carpetas separadas por / y extensión .py.`,
      });
      return;
    }
    if (seen.has(path)) problems.push({ file, text: `Ruta repetida: ${path}.` });
    seen.add(path);
    if (hasBadChars(content)) {
      problems.push({ file, text: `${path} contiene un carácter no permitido.` });
    }
  });
  if (total > LIMITS.totalBytes) {
    problems.push({
      file: null,
      text: `Los archivos pesan ${Math.ceil(total / 1024)} KB; el máximo es 256 KB en total.`,
    });
  }
  if (!files.find((f) => f.path === "main.py")?.content.trim()) {
    problems.push({ file: null, text: "Falta main.py, o está vacío." });
  }
  return problems;
}

function checkName(name: string, key: string, seen: Set<string>): string | null {
  if (!name.trim()) return "Escribe un nombre.";
  if (bytes(name) > LIMITS.name) return "El nombre es demasiado largo.";
  if (hasBadChars(name)) return "El nombre contiene un carácter no permitido.";
  if (seen.has(key)) return "Ya hay otro con este nombre.";
  seen.add(key);
  return null;
}

function checkText(text: string): string | null {
  if (bytes(text) > LIMITS.text) return "Ese texto es demasiado largo (máximo 16 KB).";
  return hasBadChars(text) ? "El texto contiene un carácter no permitido." : null;
}

const collect = (entries: [string, string | null][]): Errors =>
  Object.fromEntries(entries.filter((e): e is [string, string] => e[1] !== null));

/** Claves de la forma `<índice>.<campo>`. */
export function validateCases(cases: TestCase[]): Errors {
  const seen = new Set<string>();
  return collect(
    cases.flatMap((c, i): [string, string | null][] => [
      [`${i}.name`, checkName(c.name, c.name.trim(), seen)],
      [`${i}.stdin`, checkText(c.stdin)],
      [`${i}.expectedOutput`, checkText(c.expectedOutput)],
    ]),
  );
}

export function validateRubric(rubric: Criterion[]): Errors {
  const seen = new Set<string>();
  return collect(
    rubric.flatMap((c, i): [string, string | null][] => [
      [`${i}.name`, checkName(c.name, c.name.trim().toLowerCase(), seen)],
      [`${i}.description`, checkText(c.description)],
      [
        `${i}.maxScore`,
        Number.isInteger(c.maxScore) && Number(c.maxScore) >= 1 ? null : "Entero mayor que 0.",
      ],
    ]),
  );
}

export const isActive = (s: Status) => s === "QUEUED" || s === "RUNNING" || s === "RETRYING";

const STALLED_MS = 15 * 60 * 1000;

/** FAILED siempre; en curso solo si lleva más de 15 minutos sin cambios; GRADED nunca. */
export function canRequeue(s: { status: Status; updatedAt: string }, now: number): boolean {
  if (s.status === "FAILED") return true;
  return isActive(s.status) && now - Date.parse(s.updatedAt) > STALLED_MS;
}

export const POLL_LIMIT_MS = 5 * 60 * 1000;

/** Espera hasta la siguiente consulta, o null si se agotaron los 5 minutos. */
export function pollDelay(elapsed: number, hidden: boolean): number | null {
  if (elapsed > POLL_LIMIT_MS) return null;
  if (hidden) return 10_000;
  return elapsed < 30_000 ? 2000 : 5000;
}

/** Destino tras iniciar sesión: solo rutas del propio rol, nunca una URL externa. */
export function safeReturn(path: string | null, home: string): string {
  const area = home.split("/")[1];
  return area && path?.startsWith(`/${area}/`) ? path : home;
}

/** Identificador de organización (docs §2). */
export const SLUG_RE = /^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/;
const RESERVED = ["admin", "api", "app", "platform", "www"];

export function slugProblem(slug: string): string | undefined {
  if (!SLUG_RE.test(slug))
    return "Solo minúsculas, números y guiones, de 3 a 40 caracteres, sin guion al principio ni al final.";
  if (RESERVED.includes(slug)) return "Ese identificador está reservado; prueba otro.";
}

/** Sugerencia de slug a partir del nombre, con las reglas de docs §2 en su orden. */
export const slugify = (name: string) =>
  name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40)
    .replace(/-$/, "");

/** Número de página de la URL, desde 1. */
export const pageParam = (value: string | null) => Math.max(1, Math.trunc(Number(value)) || 1);

/** main.py primero: el servidor no garantiza el orden de las claves de `files`. */
export const mainFirst = (a: string, b: string) =>
  Number(b === "main.py") - Number(a === "main.py") || a.localeCompare(b);
