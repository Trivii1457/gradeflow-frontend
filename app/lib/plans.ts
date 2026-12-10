// Datos comerciales que la API no conoce (docs §11). Los completa el propietario antes de publicar.
import type { Plan, PlanInfo } from "./api";

export const PLAN_LABEL: Record<Plan, string> = { BASIC: "Básico", PRO: "Pro" };

/** Respaldo si GET /public/plans falla; la API es la fuente cuando responde. */
export const FALLBACK_PLANS: PlanInfo[] = [
  { code: "BASIC", maxCourses: 4 },
  { code: "PRO", maxCourses: 15 },
];

const PRECIOS: Record<Plan, string> = {
  BASIC: "$ 20.00", // por ejemplo "USD 00 / mes"
  PRO: "$ 60.00",
};

const CONTACTO = "mailto: info@gradeflow.com";

const filled = (value: string) => (value.startsWith("<") ? null : value);
export const price = (plan: Plan) => filled(PRECIOS[plan]) ?? "Consúltanos";
/** Contacto como texto y enlace. Acepta un correo (con o sin "mailto:") o una URL. */
export function contact() {
  const label = filled(CONTACTO)?.replace(/^mailto:\s*/i, "").trim();
  if (!label) return null;
  return { label, href: /^https?:\/\//.test(label) ? label : `mailto:${label}` };
}
