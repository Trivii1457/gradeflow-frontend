# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary user: a **student** submitting code. They paste a Python solution against a
single seeded demo assignment and wait for the automated compilation result. They
work on their own (not necessarily in a classroom), one submission at a time, and
need to know quickly whether their code compiled, had a syntax error, or whether
something failed on the system side.

Instructors/graders are *not* a user of the Phase 1 frontend; grading roles are out
of scope for this phase.

## Product Purpose

GradeFlow is an automated code-grading system. Its backend accepts a code submission,
compiles/runs it asynchronously, and reports the outcome. The **Phase 1 frontend**
exists to do exactly one job well: let a student submit Python source against the demo
assignment and see the asynchronous compilation result clearly. Success = the student
submits, understands the current processing state at all times, and gets an
unambiguous final verdict (compiled / their code has a syntax error / the system
failed).

## Positioning

The mechanism is **asynchronous grading with an explicit status lifecycle**: a
submission is queued, picked up by a worker, and resolved into one of three final
states. The product's honesty about *which kind* of outcome occurred — the student's
code vs. their input vs. the infrastructure — is the thing to preserve. This is an
early-phase product; no competitive or market positioning claims are confirmed yet.

## Operating Context

- Core workflow: **POST submission → poll status → show result.** Processing is
  asynchronous; the POST only enqueues (`202 Accepted`, status `QUEUED`).
- Polling: `GET /api/v1/submissions/{id}` every 1–2 s until a final state, with a
  retry cap (~30 s). No WebSockets or SSE in Phase 1.
- Backend: REST JSON API, default base `http://localhost:8080`, prefix `/api/v1`.
  No authentication in Phase 1.
- Fixed demo assignment id: `11111111-1111-1111-1111-111111111111` (there is no
  endpoint to create or list assignments in Phase 1, so the frontend works against
  this known id).
- CORS is **not** enabled on the backend. Dev must use the Next.js dev-server proxy
  (`/api` → `localhost:8080`) rather than calling cross-origin.

## Capabilities and Constraints

Confirmed capabilities (Phase 1):
- Submit one Python source string (`{ "sourceCode": "..." }`), max ~1 MB.
- Poll a submission by id and render its state.

Status lifecycle:
- Non-final: `QUEUED`, `RUNNING`.
- Final: `COMPILED` (exit 0, success — green), `COMPILE_ERROR` (student code has a
  syntax error; show `result.stderr` — amber), `FAILED` (system/timeout, not the
  student's fault; invite retry — red).
- `result` is `null` until a final state.

Error handling rules (product truth, not UI taste):
- API errors return a uniform `{ "error": "..." }` body. `400` = empty/too-large/
  unsupported input, `404` = unknown assignment or submission id.
- `COMPILE_ERROR` is a **valid `200` result, not an HTTP/network failure** — treat it
  as an outcome to display, never as an error state.
- The UI must distinguish three failure classes: user input (`400/404`), student code
  (`COMPILE_ERROR`), and system (`FAILED`).

Technical constraints:
- Stack (already scaffolded): Next.js 16.4, React 19.3, Tailwind CSS v4, TypeScript.
- UI copy is **Spanish by default, built i18n-ready** so other languages can be added
  later.

Explicitly out of scope in Phase 1 (the frontend must not imply these exist):
login / users / roles, creating or listing assignments, listing submissions, a graded
report (`/report`), multiple languages (Python only), and file upload (code is sent as
text, not an uploaded file).

## Brand Commitments

- Product name **GradeFlow** is fixed.
- No visual identity assets exist yet: the repo ships only the Next.js/Vercel
  placeholder SVGs (`public/next.svg`, `public/vercel.svg`), no logo, palette, or
  typography committed by the user. Visual direction is open for later new-work.

## Evidence on Hand

- `docs/frontend-integration.md` — the authoritative Phase 1 integration guide
  (endpoints, state lifecycle, polling pattern, error contract). In Spanish.
- `api-contract/openapi.yaml` — referenced as the contract source of truth, but it
  lives in the **parent backend repo**, not in this frontend repo.
- No real testimonials, customers, benchmarks, pricing, or deployment facts exist.
  Future work must not fabricate any.

## Product Principles

1. **The state is always legible.** The student should never wonder what is happening;
   queued, running, and each final verdict are unmistakable.
2. **Name the kind of outcome.** Compiled, syntax error in your code, and system
   failure are three different messages with three different tones and next actions.
3. **A syntax error is a result, not a crash.** Show `stderr` as useful feedback, calm,
   not alarming.
4. **Stay inside Phase 1 truth.** Don't surface affordances for features the backend
   doesn't have (auth, assignment management, reports, other languages, uploads).
5. **Spanish-first, i18n-ready.** Natural Spanish copy today without hard-coding it so
   it blocks translation tomorrow.
