// Errores de la API traducidos a textos propios (docs/frontend-integration.md §8).
// Los `detail` llegan en inglés: son claves de este diccionario, nunca texto de interfaz.

export class ApiError extends Error {
  status: number;
  detail: string;
  constructor(status: number, detail: string) {
    super(`${status} ${detail}`);
    this.status = status;
    this.detail = detail;
  }
}

/** Errores por nombre de campo; la clave "" es el error general del formulario. */
export type Errors = Record<string, string>;

const OFFLINE = "Sin conexión con el servidor. Revisa tu red e inténtalo de nuevo.";
const TOO_LONG = "Ese texto es demasiado largo (máximo 16 KB).";
const BUSY = "El servicio está ocupado. Inténtalo en un momento.";
const COURSE_LIMIT =
  "Tu organización llegó al límite de cursos de su plan. Pide a su administrador que solicite un plan mayor.";
const ORG_BUSY = "Tu organización tiene muchas entregas en evaluación. Inténtalo en unos minutos.";

const BY_DETAIL: Record<string, string> = {
  "Invalid credentials": "Correo o contraseña incorrectos.",
  "Email already registered": "Ese correo ya tiene una cuenta en esta organización.",
  "This account exists in several organizations; sign in with the organization":
    "Tu correo tiene cuenta en varias organizaciones. Escribe el identificador de la tuya.",
  "Organization not found": "No existe esa organización. Revisa el enlace.",
  "Organization is suspended": "Tu organización está suspendida. Contacta con su administrador.",
  "Invalid organization slug":
    "El identificador solo admite minúsculas, números y guiones, de 3 a 40 caracteres.",
  "Organization slug already taken": "Ese identificador ya está en uso; prueba otro.",
  "Plan BASIC allows at most 4 courses": COURSE_LIMIT,
  "Plan PRO allows at most 15 courses": COURSE_LIMIT,
  "Your organization has too many submissions being evaluated; try again in a few minutes": ORG_BUSY,
  "Invalid teacher signup code": "El código de docente no es correcto.",
  "Password exceeds 72 bytes": "La contraseña es demasiado larga.",
  "Authentication required": "Tu sesión terminó. Inicia sesión otra vez.",
  "Insufficient permissions": "Tu rol no permite esta acción.",
  "You do not have access to this course": "No tienes acceso a este curso.",
  "You do not have access to this assignment": "No tienes acceso a esta asignación.",
  "You do not have access to this submission": "No tienes acceso a esta entrega.",
  "Only the course teacher or an admin may manage assignments":
    "Solo el docente del curso puede hacer esto.",
  "Only students or admins may submit code": "Solo los estudiantes entregan código.",
  "Course not found": "No encontramos ese curso.",
  "Assignment not found": "No encontramos esa asignación.",
  "Submission not found": "No encontramos esa entrega.",
  "Report not found": "No encontramos ese reporte.",
  "Student is already enrolled": "Ya estás en este curso.",
  "testsWeight must be between 0 and 100": "El peso de las pruebas va de 0 a 100.",
  "Test case names must be non-blank and unique": "Cada caso necesita un nombre distinto.",
  "At most 20 test cases are allowed": "Máximo 20 casos de prueba.",
  "At most 10 criteria are allowed": "Máximo 10 criterios.",
  "Criterion names must be non-blank and unique": "Cada criterio necesita un nombre distinto.",
  "Criterion maxScore must be positive": "El puntaje máximo debe ser un entero mayor que 0.",
  "stdin exceeds 16384 bytes": TOO_LONG,
  "expectedOutput exceeds 16384 bytes": TOO_LONG,
  "Criterion description exceeds 16384 bytes": TOO_LONG,
  "Assignment has no test cases or rubric yet":
    "Esta tarea todavía no está lista para recibir entregas.",
  "You already have a submission in progress for this assignment":
    "Ya tienes una entrega en evaluación. Espera a que termine.",
  "Assignment submission deadline has passed": "El plazo de esta tarea terminó.",
  "The evaluation queue is unavailable; please try again in a moment": BUSY,
  "Submission is not graded yet": "Todavía se está evaluando.",
  "Evaluation of this submission failed, so there is no report":
    "No se pudo evaluar esta entrega. No es culpa de tu código.",
  "Only failed, queued or stalled submissions can be requeued":
    "Esta entrega ya no se puede reencolar. Su estado cambió.",
  "The student already has a newer submission in progress for this assignment":
    "El estudiante ya envió otra entrega; espera a que termine.",
};

const BY_PATTERN: [RegExp, string][] = [
  [/must not contain NUL/, "El texto contiene un carácter no permitido."],
  [
    /^(Invalid file path|Duplicate file path|Files exceed|A submission needs|main\.py is required|Every file needs|files is required)/,
    "Revisa los archivos de tu entrega.",
  ],
];

const BY_STATUS: Record<number, string> = {
  0: OFFLINE,
  400: "Revisa los datos.",
  401: "Tu sesión terminó. Inicia sesión otra vez.",
  402: COURSE_LIMIT,
  403: "No tienes permiso para hacer esto.",
  404: "No encontramos lo que buscas.",
  409: "El estado cambió mientras tanto. Recarga e inténtalo de nuevo.",
  422: "El plazo de esta tarea terminó.",
  429: ORG_BUSY,
  502: OFFLINE,
  503: BUSY,
  504: OFFLINE,
};

export function message(err: unknown): string {
  if (!(err instanceof ApiError)) return "Ocurrió un error inesperado.";
  return (
    BY_DETAIL[err.detail] ??
    BY_PATTERN.find(([re]) => re.test(err.detail))?.[1] ??
    BY_STATUS[err.status] ??
    "Algo salió mal. Inténtalo de nuevo."
  );
}

// Errores sin la forma `campo: mensaje` que aun así pertenecen a un input concreto.
const FIELD_OF: Record<string, string> = {
  "Email already registered": "email",
  "Invalid teacher signup code": "teacherCode",
  "Password exceeds 72 bytes": "password",
  "testsWeight must be between 0 and 100": "testsWeight",
  "Invalid organization slug": "slug",
  "Organization slug already taken": "slug",
};

function fieldText(text: string): string {
  if (/must not be (blank|null|empty)/.test(text)) return "Este campo es obligatorio.";
  if (/well-formed email/.test(text)) return "Escribe un correo válido.";
  const size = text.match(/size must be between (\d+) and (\d+)/);
  if (size) {
    return size[1] === "0"
      ? `Máximo ${size[2]} caracteres.`
      : `Debe tener entre ${size[1]} y ${size[2]} caracteres.`;
  }
  return "Revisa este dato.";
}

/** Reparte un error de la API entre los campos de un formulario. */
export function formErrors(err: unknown): Errors {
  if (err instanceof ApiError && err.status === 400) {
    const parts = err.detail.split("; ").map((p) => p.match(/^(\w+): (.+)$/));
    if (parts.every((p) => p !== null)) {
      return Object.fromEntries(parts.map((p) => [p[1], fieldText(p[2])]));
    }
  }
  const field = err instanceof ApiError ? FIELD_OF[err.detail] : undefined;
  return { [field ?? ""]: message(err) };
}
