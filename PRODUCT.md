# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Student.** Joins a course with an invite code, writes or uploads one or more `.py`
  files for an assignment, submits them and reads the report. Works alone, one submission
  in progress per assignment.
- **Teacher.** Creates courses and assignments, defines test cases and a rubric, reviews
  every submission and requeues the ones the system failed to evaluate.
- **Admin.** Runs one organization (a school, a university, an academy): shares the access
  link and the teacher code, sees the members and requests a plan change. Created when the
  organization signs up.
- **Owner** (`PLATFORM_ADMIN`). Runs the service: sees every organization, applies plans after
  payment and suspends or reactivates. Never sees courses or submissions.

Everything happens inside an **organization**, identified by its slug (`/o/{slug}/login`).
Accounts, courses and reports never cross organizations.

## Product Purpose

GradeFlow grades Python code automatically. A worker runs the submission in a sandbox
against the test cases, an AI scores the rubric, and the student gets a grade from 0 to 5
with a report: cases passed, score per criterion and notes on specific lines of code.
Success = the student always knows what state the submission is in and understands why
they got that grade; the teacher can set up an assignment and review results unaided.

## Positioning

**Asynchronous grading with an explicit lifecycle, and feedback anchored to the code.**
The product is honest about which kind of outcome occurred: the student's code or the
infrastructure. No competitive or market claims are confirmed yet.

## Operating Context

- Submit, poll, report. `POST` only enqueues (`202`, `QUEUED`). Poll every 2 s for 30 s,
  then every 5 s, up to 5 minutes. No WebSockets or SSE.
- Two surfaces in one project: the public sales page (`/`) and the working app.
- REST JSON API under `/api/v1`, bearer token with no refresh (24 h by default), kept in
  `sessionStorage`. The browser calls this app's own origin and Next forwards `/api` to the
  backend (see README).

## Capabilities and Constraints

Status lifecycle: `QUEUED`, `RUNNING`, `RETRYING` are in progress; `GRADED` and `FAILED`
are final.

- Syntax errors, exceptions, infinite loops and wrong output end in `GRADED` with failing
  cases. `FAILED` is **always** the system's fault: never ask the student to fix anything.
- Students see hidden cases only as passed or failed, and never how many there are before
  submitting. Teachers see everything.
- Report text comes from students or an AI: always rendered as plain text, never as HTML.
- An assignment's title, statement, deadline and weight cannot change after creation. Its
  test cases and rubric are replaced as a whole.
- Plans limit courses per organization (Basic 4, Pro 15; read from `GET /public/plans`).
  There is no online payment: the admin requests Pro, the owner applies it after charging
  outside the app. Prices and contact live in `app/lib/plans.ts` and are filled in by the owner.
- A suspended organization's tokens get 401 and its pending submissions end `FAILED`.
- API `detail` messages are in English and are never shown: `app/lib/errors.ts` maps them.

Stack: Next.js 16.4, React 19.3, Tailwind CSS v4, TypeScript.

Not in the backend, so not in the UI: see `docs/frontend-integration.md` §10.

## Brand Commitments

- Product name **GradeFlow** is fixed.
- Visual identity is committed in `DESIGN.md`.

## Evidence on Hand

- `docs/frontend-integration.md`: the authoritative integration guide, in Spanish.
- `api-contract/openapi.yaml`: the contract, which lives in the **backend repo**.
- No testimonials, customers, benchmarks or pricing exist. Do not fabricate any.

## Product Principles

1. **The state is always legible.** Queued, running, retrying and each final outcome are
   unmistakable.
2. **Name the kind of outcome.** The student's code and the system failing are different
   messages with different tones and next actions.
3. **Feedback lives next to the code.** Each note appears under the line it refers to.
4. **Never lose the user's work.** Drafts survive reloads, expired sessions and conflicts.
5. **Stay inside the backend's truth.** No affordances for things the API does not do.
6. **Spanish first.** Plain, direct copy.
