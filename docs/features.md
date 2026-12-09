# CPMS Feature Inventory (Part B)

**Version:** 3.4 (F-15 PR #79 review, 2026-12-09)
**Related:** [SRS](srs.md) · [Traceability](traceability.md) · [Sprint plan](sprints/plan.md) · [Sprint 2 contracts](sprints/sprint-2/plan.md) · [Sprint 3 contracts](sprints/sprint-3/plan.md)

| ID | Feature | Description | Requirements | Depends on | Sprint |
|---|---|---|---|---|---:|
| F-01 | Authentication and current user | Login screen, bcrypt check, expiring DB session cookie, logout, `me`, login protections. | FR-01, NFR-01, NFR-02, NFR-03, NFR-09, NFR-10 | F-06 | 1 |
| F-02 | Role and team ownership enforcement | Session-derived identity, role guards, team scope, uniform 404, shared security middleware. | FR-02, BR-06, BR-07, NFR-01, NFR-03, NFR-07, NFR-08, NFR-10, NFR-11, NFR-12 | F-01 | 1 |
| F-03 | Create milestone | Supervisor creates a milestone with a due date for a supervised team. | FR-03, BR-03, BR-07 | F-01, F-02, F-07 | 1 |
| F-04 | Submit milestone work | Team member submits title, description and link before the deadline; one per milestone. | FR-04, BR-01, BR-02, BR-04, BR-07 | F-01, F-02, F-03 | 1 |
| F-05 | Supervisor feedback | Supervisor records immutable feedback on a submission of a supervised team. | FR-05, BR-05, BR-07 | F-01, F-02, F-04 | 1 |
| F-06 | Foundation and seed | Schema, migration, env handling, test DB, health and ready, idempotent seed of teams, members, milestones, submissions. | FR-06, NFR-02, NFR-06, NFR-12 | none | 1 |
| F-07 | Scoped views and progress | Team, milestone, submission and feedback views; supervisor team list; computed milestone status. | FR-07, BR-06, NFR-04, NFR-05 | F-01, F-02 | 1 |
| F-08 | Revisions and resubmission | Up to 5 versions per milestone with preserved history; feedback and grades only on the current revision. | FR-08, BR-01, BR-02, BR-04, BR-05, BR-07, BR-08 | F-04, F-05, F-07 | 2 |
| F-09 | Milestone management | Edit title, description and due date; close a milestone; CLOSED status. | FR-09, BR-03, BR-06, BR-07, BR-09 | F-03, F-07 | 2 |
| F-10 | Grades | Supervisor grade 0 to 100 on a revision after its feedback; team and supervisor visibility. | FR-10, BR-05, BR-06, BR-07, BR-10 | F-05, F-08 | 2 |
| F-11 | Progress board and reports | Scoped team counts by milestone status and report totals. Implemented and verified locally for final delivery. | FR-11, BR-06 | F-07, F-08, F-09, CR-01 | 3 |
| F-12 | Search and filter | Find permitted milestones by title and status with team-scoped counts and pagination. | FR-12, BR-06, BR-11 | F-07, F-08, F-09 | 3 |
| X-01 | Docker, CI/CD, GCP deployment | Container, pipeline, Cloud Run, Cloud SQL, Secret Manager. | NFR-06 | Sprints 1 to 3 | Lab 5 |
| F-13 | Application UI refresh (optional/stretch) | Consistent responsive visual system, navigation, accessible forms and workflow states across all Student/Supervisor screens. | FR-13 (proposed addition), NFR-04; regression of FR-01 to FR-12 | F-01 to F-12, released CR-01 | 3 |
| F-15 | [Team project details](sprints/sprint-3/F-15-team-project-details.md) | Current Student members and the assigned Supervisor edit the two shared project fields on Team details through `PUT /api/teams/:teamId/project`. | FR-15, BR-06, BR-13; AC-116 to AC-120 | F-01, F-02, F-06, F-07 | 3 |

F-08 to F-10 were approved on 2026-11-25 (Drarun's approving reviews on PR #59, #60 and #61); F-11 and F-12 are proposed and not yet approved (see the [SRS](srs.md) decisions D-16 to D-23); contracts are in `docs/sprints/sprint-2/` and `docs/sprints/sprint-3/`. F-11 is contract only in Deliverable 2. X-01 is a named system responsibility delivered in Lab 5.

## Feature order inside Sprint 1

F-06, F-01, F-02, F-07 (read paths and team scope), F-03, F-04, F-05. See the [Sprint 1 plan](sprints/sprint-1/plan.md).

## Final-delivery status revision

F-08 to F-10 were released in Sprint 2. Sprint 3 staging `49a63b3` includes F-12, F-13 and CR-01. The [F-11 verification record](sprints/sprint-3/evidence/F-11-verification.md) records passing local checks. The [final-delivery ledger](final-delivery.md) tracks verification and acceptance of the assessed release.

Version history addition: 3.1 (2026-12-02) records implementation status and final verification. Revision 3.2 (2026-12-02) adds the proposed [F-13 UI refresh contract](sprints/sprint-3/F-13-ui-refresh.md), FR-13 and AC/TEST-105 to 110. F-11 remains Progress board and reports. F-13 is specification-only; design review, implementation and final acceptance remain pending.

## Version history

| Version | Date | Change |
|---|---|---|
| 3.4 | 2026-12-09 | Add F-15, its API route and requirement mapping. |
| 3.3 | 2026-12-02 | PR #72 review: F-13 optional/stretch, outside required final scope pending design/schedule. |
| 3.2 | 2026-12-02 | F-13 proposal and draft verification targets. |
| 3.1 | 2026-12-02 | Final-delivery status and verification obligations. |
| 3.0 | 2026-11-25 | Sprint 2 approvals and Sprint 3 proposal inventory. |
