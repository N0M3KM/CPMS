# F-15 Team project name and description

## Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 2026-12-09 | Proposed Sprint 3 follow-up for review. |
| 1.0 | 2026-12-09 | Drarun Yookphan (N0M3KM) approved the scope for implementation in the project chat. Delivery is tracked in [Issue #77](https://github.com/N0M3KM/CPMS/issues/77). |
| 1.1 | 2026-12-09 | Address [Jinnakan's PR #79 review](https://github.com/N0M3KM/CPMS/pull/79#pullrequestreview-6257505987). Record the requirement source, last-save behavior and browser fixture. Verify removal revokes project access. |

Sprint 3 follow-up originally based on `ec85df5`. The review revision integrates `sprint-3-staging` at `ec1f8d5`, which includes F-14.

Owner: Drarun Yookphan (@N0M3KM). Peer reviewer: Jinnakan Chaviengpob (@Jinnakan).

## Scope

The stakeholder source is *CPE 334 Group Work Specification* (`group_work_specs_v1.pdf`, issued 6 October 2026), Section 6, *Ten project themes and Sprint 1 examples*, Theme 6, *Course Project Management System*, page 6. The brief calls for team management and defined supervision scope. Shared project name and description fields are the team's implementation decision approved for F-15.

A Student on a team and the Supervisor assigned to that team can set and edit one shared Project Name and Project Description on Team details. These belong to the team project and are separate from the team name, milestones and submissions. Existing teams can start with both fields unset. The fields are visible to current team members and the assigned Supervisor.

## Traceability

FR-15; BR-06, BR-13; NFR-01, NFR-03, NFR-08, NFR-11.

Dependencies: F-01 authentication, F-02 team scope, F-06 team records and F-07 team detail. F-14 is used to verify project access after a roster change.

## Implementation design

An additive Prisma migration adds nullable `projectName` and `projectDescription` columns to `Team`. The existing team detail DTO exposes both fields. `PUT /api/teams/:teamId/project` validates both values and saves them in a single scoped update. When users save concurrently, the last successful save determines both values. The form has no version check or conflict warning.

## Acceptance and verification

- **AC-116 / TEST-116**. A Student member can save the first project name and description and update them later. Reload and re-login show the same saved values on Team details.
- **AC-117 / TEST-117**. The assigned Supervisor can edit either value through the same form. The latest saved project details are visible to Student members, with the team name and existing milestone/submission history preserved.
- **AC-118 / TEST-118**. Require a trimmed project name of 1–100 characters and a trimmed description of 1–1,000 characters on save. Reject invalid or unexpected fields without changing stored data. Render saved content as text.
- **AC-119 / TEST-119**. Return 401 for missing/expired sessions and the same 404 for a foreign team and an unknown team. Students without a team and Supervisors assigned elsewhere cannot access or modify these fields.
- **AC-120 / TEST-120**. Browser verification: Student saves project details, Supervisor edits them, and Student reloads to verify the update. Cover unset fields and a validation error with recovery.

Use API and database integration tests for access, validation and persistence. TEST-120 expects both project fields to be unset and leaves the edited values in its disposable database. Run it via the standard Playwright configuration, which resets and seeds a guarded `_test` database. Record TDD red and green results before marking an acceptance criterion complete.
