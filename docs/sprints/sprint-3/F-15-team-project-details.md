# F-15 Team project name and description

## Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 2026-12-09 | Proposed Sprint 3 follow-up for review. |
| 1.0 | 2026-12-09 | Scope approved for implementation. Track delivery in [Issue #77](https://github.com/N0M3KM/CPMS/issues/77). |

Sprint 3 follow-up from `ec85df51858e2d82a186a409a8fdacaabcf85c58`. Target base: `sprint-3-staging`.

Owner: Drarun Yookphan (@N0M3KM). Peer reviewer: Jinnakan Chaviengpob (@Jinnakan).

## Scope

A Student on a team and the Supervisor assigned to that team can set and edit one shared Project Name and Project Description on Team details. These belong to the team project and are separate from the team name, milestones and submissions. Existing teams can start with both fields unset. The fields are visible to current team members and the assigned Supervisor.

## Traceability

FR-15; BR-06, BR-13; NFR-01, NFR-03, NFR-08, NFR-11.

Dependencies: F-01 authentication, F-02 team scope, F-06 team records, F-07 team detail. Can be reviewed independently of F-14.

## Implementation design

Add nullable fields to Team in an additive Prisma migration so preexisting teams load with an unset state. Use a dedicated scoped update for project details and expose the fields through the existing team detail DTO. Validate both fields at the request boundary and save them together.

## Acceptance and verification

- **AC-116 / TEST-116**. A Student member can save the first project name and description and update them later. Reload and re-login show the same saved values on Team details.
- **AC-117 / TEST-117**. The assigned Supervisor can edit either value through the same form. The latest saved project details are visible to Student members, with the team name and existing milestone/submission history preserved.
- **AC-118 / TEST-118**. Require a trimmed project name of 1–100 characters and a trimmed description of 1–1,000 characters on save. Reject invalid or unexpected fields without changing stored data. Render saved content as text.
- **AC-119 / TEST-119**. Return 401 for missing/expired sessions and the same 404 for a foreign team and an unknown team. Students without a team and Supervisors assigned elsewhere cannot access or modify these fields.
- **AC-120 / TEST-120**. Browser verification: Student saves project details, Supervisor edits them, and Student reloads to verify the update. Cover unset fields and a validation error with recovery.

Use API and database integration tests for access, validation, conflicts and persistence. Use Playwright for the browser acceptance case. Record TDD red and green results before marking an acceptance criterion complete.
