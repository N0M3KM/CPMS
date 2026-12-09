# CPMS System-Level Software Design Specification (Part C)

**Version:** 3.3 (F-15 PR #79 review, 2026-12-09)

## Final Sprint 3 design addendum (2026-12-02)

F-13 adds the shared client visual system and responsive layouts for the complete screen inventory in its [contract](sprints/sprint-3/F-13-ui-refresh.md). Use existing React/TypeScript/Router and CSS variables/modules; agree labelled visual references before implementation. It adds no endpoint, permission, database migration or domain rule. Preserve route behavior, server-derived identity, accessible workflow states and the shared cutoff calculation. F-11 continues to own Progress board data and reporting; F-13 styles and integrates its interface. Version addition: F-13 requested 2026-12-02, design/implementation pending.

This proposed revision adds the final design targets to the baseline below. Reconcile the complete SDS with released Sprint 2/CR-01 before embedding it in the final PDF; do not describe planned F-11 as deployed. Exact reviewed source versions are in the [Sprint 3 plan](sprints/sprint-3/plan.md).

- F-11 adds authenticated GET /api/progress for both roles, a Progress navigation page, scoped team rows and report totals. Apply session-derived team scope in the database before aggregation. Count every scoped milestone once using the newest revision and shared status helper. No search-window cap and no new F-11 tables/migration. DTO/error shapes and query rejection are defined in the [contract](sprints/sprint-3/F-11-progress-board.md).
- F-12 GET /api/search matches milestone titles only, filters by computed status/team, and pages within its documented 1,000-row window. Scope precedes filtering/counting/paging; no foreign counts. See its [contract](sprints/sprint-3/F-12-search-filter.md).
- Released CR-01 persists gracePeriodMinutes with default zero and allowed values 0/15/30/60 through an additive migration. Share submissionClosesAt calculation across writes, detail, board and search. Use the server clock and strict greater-than cutoff for overdue; never let a client-provided identity/role determine scope.
- Both read endpoints use whitelist DTOs, no-store and backend authentication. Anonymous/expired/revoked sessions return 401; both roles may read their scope. Existing write-role denials and uniform foreign/missing 404 remain required.
- Release the reviewed final commit on main and deploy the same version with durable PostgreSQL; record image/revision/version and persisted retrieval before/after redeploy. Keep secrets in environment/private handoff and placeholders in examples.

Version history addition: 2026-12-02, final board/search/cutoff/access/deployment targets added for review; final verification and complete-document reconciliation remain open in [final delivery](final-delivery.md).


**Related:** [SRS](srs.md) · [Architecture plan](architecture.md) · [Sprint 1 plan](sprints/sprint-1/plan.md) · [Sprint 2 plan](sprints/sprint-2/plan.md) · [Sprint 3 plan](sprints/sprint-3/plan.md) · [AGENTS.md](../AGENTS.md)

## Version history

| Version | Date | Change |
|---|---|---|
| 3.3 | 2026-12-09 | Document the F-15 team fields, scoped route and role permissions. |
| 3.2 | 2026-12-02 | Address PR #72 review: F-13 optional pending design/schedule; clarify decision records. |
| 3.1 proposed | 2026-11-28 | CR-01 adds persisted grace minutes, the computed cutoff and its use in scoped views. |
| 3.0 | 2026-11-25 | Data model gains `Submission.revisionNo`, `Milestone.closedAt` and `Grade`; status gains CLOSED; API and role matrix gain revisions, edit, close, grade and search routes. Design for F-08 to F-12; items are planned until built and verified. |
| 2.1 | 2026-11-07 | Status updated after Sprint 1 implementation; no requirement, rule or acceptance-criteria change. |
| 2.0 | 2026-11-06 | Data model, API, UI and permission matrix reworked for Theme 6. |
| 1.0 | 2026-11-06 | Initial (proposal domain, superseded). |

## 1. Architecture and stack

| Layer | Choice | Responsibility |
|---|---|---|
| UI | React, TypeScript, Vite, React Router, CSS variables | Accessible forms, navigation, client feedback. Not a security boundary. |
| API and application | Node, Express, TypeScript, Zod | Validate input, authenticate the session, derive user and role, authorize by team, apply rules transactionally, return safe JSON. |
| Database | PostgreSQL with Prisma | Persist users, sessions, teams, memberships, milestones, submissions, feedback; additive migrations; constraints. |
| Tests | Vitest, Supertest, Playwright | Unit, API and DB integration on a separate test DB, two E2E journeys. |

The UI talks to the API over JSON REST with a session cookie. Business rules BR-01 to BR-07 are enforced in the application layer and, where concurrency matters, backed by a database constraint or transaction. This is a modular monolith: one container in production, with Express serving the built client. It satisfies the spec's UI to API to persistent database requirement.

```mermaid
flowchart LR
  Browser[React TypeScript Vite UI] -->|JSON REST and session cookie| API[Express TypeScript API]
  API -->|Zod validation, auth, team scope, rules| DB[(PostgreSQL Prisma)]
  Seed[Idempotent synthetic seed] --> DB
  API -->|Production serves built assets| Browser
```

## 2. Data model

```mermaid
classDiagram
  class User {
    UUID id
    string email
    string name
    string passwordHash
    Role role
    datetime createdAt
  }
  class Session {
    string id
    UUID userId
    datetime expiresAt
    datetime createdAt
  }
  class Team {
    UUID id
    string name
    UUID supervisorId
    string projectName
    string projectDescription
  }
  class TeamMember {
    UUID teamId
    UUID studentId
  }
  class Milestone {
    UUID id
    UUID teamId
    string title
    string description
    datetime dueAt
    int gracePeriodMinutes
    UUID createdById
    datetime createdAt
    datetime closedAt "nullable, Sprint 2"
  }
  class Submission {
    UUID id
    UUID milestoneId
    int revisionNo "1 to 5, Sprint 2"
    string title
    string description
    string link
    UUID submittedById
    datetime submittedAt
  }
  class Feedback {
    UUID id
    UUID submissionId
    UUID supervisorId
    string comment
    datetime createdAt
  }
  class Grade {
    UUID id
    UUID submissionId
    UUID supervisorId
    int score "0 to 100, Sprint 2"
    datetime createdAt
  }
  User "1" --> "0..*" Session
  User "1" --> "0..*" Team : supervises
  Team "1" --> "1..*" TeamMember
  User "1" --> "0..1" TeamMember : student
  Team "1" --> "0..*" Milestone
  Milestone "1" --> "0..5" Submission : revisions
  Submission "1" --> "0..1" Feedback
  Submission "1" --> "0..1" Grade
  User "1" --> "0..*" Submission : submitted by
```

| Entity | Fields and constraints |
|---|---|
| `User` | `id` UUID; `email` unique, stored lowercase; `name`; `passwordHash` bcrypt only; `role` `STUDENT` or `SUPERVISOR`. |
| `Session` | Opaque random `id` (at least 128 bits); FK `userId`; `expiresAt`; `createdAt`. The cookie holds only this ID. |
| `Team` | `id`; `name` unique; FK `supervisorId` to a Supervisor. |
| `TeamMember` | Composite key `(teamId, studentId)`; `studentId` unique, so a student belongs to one team (D-05); FK to a Student. |
| `Milestone` | FK `teamId`; `title` 5 to 100; `description` 0 to 1000; `dueAt`; FK `createdById` (the team's supervisor); `createdAt`; `closedAt` nullable (Sprint 2, BR-09). `gracePeriodMinutes` is fixed at creation and defaults to zero. The allowed-values CHECK on 0, 15, 30 and 60 is defined in the additive SQL migration. Title, description and `dueAt` change only while `closedAt` is null. |
| `Submission` | (`milestoneId`, `revisionNo`) unique (BR-01 revised, BR-08); `revisionNo` 1 to 5 (database CHECK); `title` 5 to 100; `description` 20 to 2000; `link` http or https, at most 500; FK `submittedById` (a team member); `submittedAt`. Never updated or deleted; a new version is a new row. |
| `Feedback` | `submissionId` unique (BR-05); FK `supervisorId`; `comment` 10 to 2000 trimmed; `createdAt`. Never updated or deleted. |
| `Grade` (Sprint 2) | `submissionId` unique (BR-10); FK `supervisorId`; `score` integer 0 to 100 (database CHECK); `createdAt`. Never updated or deleted. |

The server computes `submissionClosesAt` from scheduled `dueAt` plus the stored duration and returns it on scoped milestone reads. Milestone detail shows both times when grace applies. The browser uses the cutoff for display and controls, and the server enforces it.

Milestone status is computed, not stored, from the current revision (the highest `revisionNo`): `REVIEWED` if it has feedback, else `SUBMITTED` if any revision exists, else `CLOSED` if `closedAt` is set, else `OVERDUE` if `submissionClosesAt` has passed, else `NOT_SUBMITTED`.

Concurrency: the first submission is revision 1, and the unique index on (`milestoneId`, `revisionNo`) makes a concurrent second first-submission fail with 409 (BR-01). Submit and revise lock the milestone row inside the transaction, so two concurrent revisions get numbers 2 and 3 and a concurrent close cannot be bypassed; edit and close are conditional writes on `closedAt` being null. BR-05 and BR-10 are the unique indexes on `Feedback.submissionId` and `Grade.submissionId`.

Time: the application reads time from an injectable clock so deadline tests are deterministic.

Database setup: Prisma migrations are additive; a separate test database has its own `DATABASE_URL`; the seed is synthetic and idempotent (see F-06).

## 3. UI conventions

Screens: Login; Student home (team, members, supervisor, milestone list with status); Milestone detail (description, due date, submission, feedback, submit form); Supervisor home (assigned teams with milestone progress); Team detail (milestones, create milestone form); Submission detail with feedback form.

Shared behavior: loading, empty, error and success states on every data view. Labeled fields with inline validation. Visible focus and keyboard access. Dates shown with the due time and an overdue badge. Actions the role cannot use are hidden, but the API stays authoritative. The submission link is rendered as text with an `rel="noopener noreferrer"` anchor only for http and https values.

Theme tokens: background `#F8FAFC`, surface white, text `#0F172A`, muted `#475569`, border `#E2E8F0`, panel `#F1F5F9`, accent `#4F46E5` (hover `#4338CA`), status `#15803D` / `#B45309` / `#B91C1C` always paired with a text label. Inter or system-ui, 16px base, line-height 1.5, 12-column card grid.

## 4. API conventions

- JSON in and out. Zod validates body, params and query; unknown fields are rejected.
- Success 200, 201 or 204. Errors use `{ "error": { "code": "...", "message": "..." } }`.
- Status codes: 400 validation, 401 unauthenticated, 403 wrong role, 404 not found or not yours (uniform), 409 rule conflict, 415 non-JSON body, 429 throttled.
- Responses never include password hashes, session tokens, other teams' data, stack traces or SQL.

| Method and path | Access | Purpose |
|---|---|---|
| `GET /api/health`, `GET /api/ready` | Public | Liveness without DB, readiness with DB. |
| `POST /api/auth/login` | Public | `{email,password}`; sets cookie. |
| `POST /api/auth/logout` | Authenticated | Revoke session. |
| `GET /api/auth/me` | Authenticated | `{id,email,name,role}`. |
| `GET /api/teams` | Authenticated | Student: own team. Supervisor: assigned teams. Each with milestone progress summary. |
| `GET /api/teams/:teamId` | Team member or team supervisor | Team, members, supervisor, milestones with status and nullable `projectName` and `projectDescription`. |
| `PUT /api/teams/:teamId/project` (F-15) | Current Team member or assigned Supervisor | Strict JSON `{projectName,projectDescription}`. Saves both fields together and returns 204. |
| `POST /api/teams/:teamId/milestones` | Team supervisor | `{title,description?,dueAt,gracePeriodMinutes?}`. |
| `GET /api/milestones/:milestoneId` | Team member or team supervisor | Milestone with `submissionClosesAt`, `closedAt`, `submission` (current revision, six Sprint 1 keys), `revisions[]` (each with `revisionNo`, feedback, grade). |
| `POST /api/milestones/:milestoneId/submission` | Team student | `{title,description,link}`; first version only. |
| `POST /api/submissions/:submissionId/feedback` | Team supervisor | `{comment}`; current revision only (Sprint 2). |
| `POST /api/milestones/:milestoneId/revisions` (F-08) | Team student | `{title,description,link}`; version 2 to 5. |
| `PATCH /api/milestones/:milestoneId` (F-09) | Team supervisor | `{title?,description?,dueAt?}`, open milestones only. The PATCH response includes the stored `gracePeriodMinutes` and recomputed `submissionClosesAt`. |
| `POST /api/milestones/:milestoneId/close` (F-09) | Team supervisor | `{}`; sets `closedAt`. |
| `POST /api/submissions/:submissionId/grade` (F-10) | Team supervisor | `{score}` integer 0 to 100; current revision with feedback. |
| `GET /api/search` (F-12, Sprint 3) | Authenticated | `q`, `status`, `teamId`, `page`, `limit`; team scope in every query. |
| `GET /api/progress` (F-11, planned) | Authenticated | Board and report counts; contract only in Deliverable 2. |

Request and response shapes are in the [Sprint 1 feature contracts](sprints/sprint-1/), the [Sprint 2 contracts](sprints/sprint-2/plan.md) and the [Sprint 3 contracts](sprints/sprint-3/plan.md). Team `progress` in `GET /api/teams` gains a `closed` count (Sprint 2).

## 5. Role and ownership matrix

"Own team" means the user is a member (Student) or the assigned supervisor (Supervisor).

| Operation | Anonymous | Student, own team | Student, other team | Supervisor, own team | Supervisor, other team |
|---|---|---|---|---|---|
| Login | Allow | Allow | n/a | Allow | n/a |
| Logout, `me` | 401 | Own session | n/a | Own session | n/a |
| List teams | 401 | Own team | n/a | Assigned teams | n/a |
| Read team, milestone, submission, feedback | 401 | Allow | 404 | Allow | 404 |
| Save team project details (F-15) | 401 | Allow for current members | 404 | Allow | 404 |
| Create milestone | 401 | 403 | 403 | Allow | 404 |
| Submit work | 401 | Allow (before deadline, once, milestone open) | 404 | 403 | 403 |
| Revise work (F-08) | 401 | Allow (open milestone, before deadline, versions 2 to 5) | 404 | 403 | 403 |
| Record feedback | 401 | 403 | 403 | Allow (once per revision, current revision only) | 404 |
| Edit or close milestone (F-09) | 401 | 403 | 403 | Allow (edit only while open; close once) | 404 |
| Record grade (F-10) | 401 | 403 | 403 | Allow (once per revision, current revision with feedback) | 404 |
| Read grades (F-10) | 401 | Allow | 404 | Allow | 404 |
| Search milestones (F-12) | 401 | Own team only | `teamId` filter returns 404 | Assigned teams only | `teamId` filter returns 404 |

The role check runs before the team check, so a Student calling a Supervisor route gets 403 even for another team. For any other cross-team read or write by an allowed role, the response is the same 404 as a nonexistent ID. No client-supplied user ID, role or team is trusted as authority.

## 6. Authentication design

- Passwords hashed with bcrypt; plaintext never stored or logged.
- Login looks up the user by lowercased email and compares the hash. Unknown emails still run a dummy compare so timing matches. Any failure returns the same generic 401.
- On success the server creates a `Session` row with `expiresAt = now + SESSION_TTL_HOURS`, revokes any session the request presented, and sets a cookie with the new ID: `httpOnly`, `SameSite=Lax`, `Path=/`, `Secure` in production.
- Auth middleware loads the session on every protected request, rejects missing, expired or revoked sessions with 401, and attaches the user ID and role. Handlers read identity only from there.
- `me` returns safe identity. Logout deletes the session and clears the cookie.
- Failed logins are throttled (NFR-10).

## 7. Configuration and secrets

| Variable | Purpose | Secret |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection (separate value for tests) | Yes |
| `PORT` | Express port | No |
| `SESSION_SECRET` | Session crypto secret if needed | Yes |
| `SESSION_TTL_HOURS` | Session lifetime | No |
| `NODE_ENV` | Runtime mode; controls `Secure` cookie | No |
| `ALLOWED_ORIGIN` | Origin accepted for state-changing requests | No |
| `SEED_STUDENT_PASSWORD` | Password for seeded students | Yes |
| `SEED_SUPERVISOR_PASSWORD` | Password for seeded supervisors | Yes |
| `REQUEST_LIMIT_PER_MINUTE` | Requests per minute per client address before 429 (NFR-10). Default 100, and production refuses a higher value; only the browser journeys raise it | No |

All config comes from the environment. `.env.example` holds placeholders only and `.env` is git-ignored. No real secret appears in Git, client code, logs, screenshots or the PDF.

## 8. Deployment plan (Lab 5, not Deliverable 1)

One container with Express serving the built client. Cloud Run runs it, Cloud SQL provides PostgreSQL, Secret Manager holds secrets, configuration stays in environment variables. CI runs build, tests and security checks on PRs and blocks failures, then a pipeline deploys accepted releases from `main`. Data must survive restart and redeploy, which the managed database provides. The app is built to be Docker-ready; no cloud command is run now.

## F-13 proposal status and provenance

F-13 provenance: UI improvement proposal discussed in the Codex chat on 2026-12-02. The clarification was "No one requests. I want to improve the UI." No named stakeholder request or public design/schedule approval is claimed. F-13 is optional stretch work, outside the required final DoD and verification ledger until design and schedule are approved. The reviewable public record is PR #72; future acceptance must name the approver, date, visual references and schedule decision.
