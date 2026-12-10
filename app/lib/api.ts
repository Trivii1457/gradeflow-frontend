// Cliente de la API de GradeFlow. Contrato: docs/frontend-integration.md y openapi.yaml (backend).
// Llamadas relativas a /api/v1; next.config.ts las reescribe hacia el backend.
import { ApiError } from "./errors";
import { expireSession, getSession } from "./session";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE ?? "/api/v1";

export type Role = "ADMIN" | "TEACHER" | "STUDENT" | "PLATFORM_ADMIN";
export type User = { id: string; email: string; fullName: string; role: Role };
export type Plan = "BASIC" | "PRO";
export type Organization = {
  id: string;
  name: string;
  slug: string;
  plan: Plan;
  requestedPlan: Plan | null;
};
/** organization es null para el propietario (PLATFORM_ADMIN). */
export type AuthResponse = { accessToken: string; user: User; organization: Organization | null };

export type PlanInfo = { code: Plan; maxCourses: number };
export type OrganizationDetails = Organization & {
  maxCourses: number;
  courses: number;
  teacherCode: string;
  active: boolean;
};
export type Member = { id: string; email: string; fullName: string; role: Role; createdAt: string };
export type PlatformSummary = {
  organizations: number;
  users: number;
  courses: number;
  submissions: number;
  pendingPlanRequests: number;
};
export type OrganizationRow = Organization & {
  active: boolean;
  createdAt: string;
  admins: number;
  teachers: number;
  students: number;
  courses: number;
  submissions: number;
};

export type Course = {
  id: string;
  name: string;
  description: string;
  inviteCode: string;
  createdAt: string;
};

export type TestCase = { name: string; stdin: string; expectedOutput: string; hidden: boolean };
/** maxScore es "" solo mientras el docente edita el campo. */
export type Criterion = { name: string; description: string; maxScore: number | "" };

export type Assignment = {
  id: string;
  courseId: string | null;
  title: string;
  description: string;
  dueDate: string | null;
  testsWeight: number;
  ready: boolean;
};
export type AssignmentDetail = Assignment & { testCases: TestCase[]; rubric: Criterion[] };

export type Status = "QUEUED" | "RUNNING" | "RETRYING" | "GRADED" | "FAILED";
export type SourceFile = { path: string; content: string };

export type SubmissionView = {
  submissionId: string;
  status: Status;
  files: Record<string, string>;
  createdAt: string;
  updatedAt: string;
};
export type SubmissionItem = {
  submissionId: string;
  studentName: string | null;
  status: Status;
  finalScore: number | null;
  createdAt: string;
  updatedAt: string;
};
export type SubmissionPage = {
  items: SubmissionItem[];
  page: number;
  size: number;
  total: number;
};

/** Un caso oculto visto por un estudiante trae solo name, hidden y passed. */
export type ReportCase = { name: string; hidden: boolean; passed: boolean } & Partial<{
  timedOut: boolean;
  exitCode: number;
  stdin: string;
  expectedOutput: string;
  stdout: string;
  stderr: string;
  durationMs: number;
}>;
export type Annotation = {
  file: string;
  line: number;
  category: string;
  snippet: string;
  suggestion: string;
};
export type Report = {
  finalScore: number;
  tests: { passed: number; total: number; cases: ReportCase[] };
  rubric: { criterion: string; score: number; max: number; comment: string }[];
  annotations: Annotation[];
  model: string;
};

export async function api<T>(method: "GET" | "POST" | "PUT", path: string, body?: unknown) {
  // Rutas públicas: no llevan token y su 401 no es una sesión vencida.
  const isAuth = /^\/(auth|public)\/|^\/organizations$/.test(path);
  const token = isAuth ? undefined : getSession()?.token;
  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  let text: string;
  try {
    res = await fetch(API_BASE + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    text = await res.text();
  } catch {
    throw new ApiError(0, "Network error"); // sin red, servidor caído o CORS
  }

  let data: unknown = null;
  let isJson = true;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    isJson = false;
  }
  if (!res.ok) {
    // Un 5xx que no es JSON lo generó el proxy: la API ni siquiera respondió.
    if (res.status >= 500 && (!isJson || !data)) throw new ApiError(502, "Bad gateway");
    // El 401 de una petición hecha con un token anterior no cierra la sesión nueva.
    if (res.status === 401 && !isAuth && token === getSession()?.token) expireSession();
    throw new ApiError(res.status, (data as { detail?: string } | null)?.detail ?? res.statusText);
  }
  if (!isJson) throw new ApiError(502, "Bad gateway");
  return data as T;
}
