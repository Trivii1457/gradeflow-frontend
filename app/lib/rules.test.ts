import assert from "node:assert/strict";
import { test } from "node:test";
import { ApiError, formErrors, message } from "./errors.ts";
import {
  slugify,
  slugProblem,
  canRequeue,
  pageParam,
  pollDelay,
  safeReturn,
  validateCases,
  validateFiles,
  validateRubric,
} from "./rules.ts";

const main = { path: "main.py", content: "print(1)" };
const ok = (...files: { path: string; content: string }[]) => validateFiles(files).length === 0;

test("validateFiles acepta lo que acepta el backend", () => {
  assert.ok(ok(main));
  assert.ok(ok(main, { path: "modelos/__init__.py", content: "" }));
  assert.ok(ok({ path: "main.py", content: "print('🐍')" }));
  assert.ok(ok(main, { path: "a.py", content: "x".repeat(262144 - main.content.length) }));
});

test("validateFiles rechaza rutas, duplicados, tamaño y caracteres inválidos", () => {
  for (const path of ["../a.py", "/a.py", "a b.py", "1a.py", "a.PY", "a\b.py", "ñ.py", "a.txt", ""]) {
    assert.equal(validateFiles([main, { path, content: "" }])[0].file, 1, path);
  }
  assert.ok(!ok());
  assert.ok(!ok(...Array.from({ length: 21 }, () => main)));
  assert.ok(!ok(main, main));
  assert.ok(!ok({ path: "main.py", content: " \n" }));
  assert.ok(!ok({ path: "src/main.py", content: "x" }));
  assert.ok(!ok(main, { path: "a.py", content: "\u0000" }));
  assert.ok(!ok(main, { path: "a.py", content: "\uD800" }));
  assert.ok(!ok(main, { path: "a.py", content: "é".repeat(131072) })); // bytes, no caracteres
});

test("validateCases y validateRubric señalan el campo", () => {
  const c = { name: "a", stdin: "", expectedOutput: "", hidden: false };
  assert.deepEqual(validateCases([c]), {});
  assert.deepEqual(Object.keys(validateCases([c, c, { ...c, name: " " }])), ["1.name", "2.name"]);
  assert.deepEqual(Object.keys(validateCases([{ ...c, stdin: "é".repeat(8193) }])), ["0.stdin"]);

  const r = { name: "Estilo", description: "", maxScore: 3 };
  assert.deepEqual(validateRubric([r]), {});
  assert.deepEqual(Object.keys(validateRubric([r, { ...r, name: " estilo " }])), ["1.name"]);
  for (const maxScore of [0, 1.5, "" as const]) {
    assert.deepEqual(Object.keys(validateRubric([{ ...r, maxScore }])), ["0.maxScore"]);
  }
});

test("canRequeue: FAILED siempre, en curso tras 15 minutos, GRADED nunca", () => {
  const now = Date.parse("2026-12-08T12:00:00Z");
  const at = (min: number) => new Date(now - min * 60000).toISOString();
  assert.ok(canRequeue({ status: "FAILED", updatedAt: at(0) }, now));
  for (const status of ["QUEUED", "RUNNING", "RETRYING"] as const) {
    assert.ok(!canRequeue({ status, updatedAt: at(14) }, now));
    assert.ok(canRequeue({ status, updatedAt: at(16) }, now));
  }
  assert.ok(!canRequeue({ status: "GRADED", updatedAt: at(60) }, now));
});

test("pollDelay: 2 s, luego 5 s, 10 s oculta y fin a los 5 minutos", () => {
  assert.equal(pollDelay(0, false), 2000);
  assert.equal(pollDelay(30_000, false), 5000);
  assert.equal(pollDelay(0, true), 10_000);
  assert.equal(pollDelay(300_001, false), null);
});

test("safeReturn solo vuelve a rutas del propio rol", () => {
  const home = "/estudiante/cursos";
  assert.equal(safeReturn("/estudiante/entregas/1?asignacion=2", home), "/estudiante/entregas/1?asignacion=2");
  for (const path of [null, "//evil.com", "https://evil.com", "/docente/cursos", "/\evil.com"]) {
    assert.equal(safeReturn(path, home), home);
  }
  assert.equal(safeReturn("//evil.com", "/"), "/");
});

test("pageParam", () => {
  assert.deepEqual([null, "x", "0", "-3", "2.7", "4"].map(pageParam), [1, 1, 1, 1, 2, 4]);
});

test("los errores de la API se muestran en español y en su campo", () => {
  assert.equal(message(new ApiError(404, "Submission not found")), "No encontramos esa entrega.");
  assert.equal(message(new ApiError(418, "nuevo")), "Algo salió mal. Inténtalo de nuevo.");
  assert.equal(message(new ApiError(400, "Invalid file path: x")), "Revisa los archivos de tu entrega.");
  assert.deepEqual(
    formErrors(
      new ApiError(400, "fullName: must not be blank; password: size must be between 8 and 72"),
    ),
    { fullName: "Este campo es obligatorio.", password: "Debe tener entre 8 y 72 caracteres." },
  );
  assert.deepEqual(formErrors(new ApiError(409, "Email already registered")), {
    email: "Ese correo ya tiene una cuenta en esta organización.",
  });
  assert.deepEqual(formErrors(new ApiError(400, "Failed to read request")), { "": "Revisa los datos." });
});

test("slugify sigue las reglas de la guía y slugProblem valida", () => {
  assert.equal(slugify("  Colegio Andino  "), "colegio-andino");
  assert.equal(slugify("Año Ñandú: Educación & Más!!"), "ano-nandu-educacion-mas");
  assert.equal(slugify("--a  --  b--"), "a-b");
  assert.equal(slugify("x".repeat(39) + " y"), "x".repeat(39));
  assert.equal(slugProblem("colegio-andino"), undefined);
  assert.ok(slugProblem("ab"));
  assert.ok(slugProblem("-abc"));
  assert.ok(slugProblem("Abc"));
  assert.ok(slugProblem("admin"));
});
