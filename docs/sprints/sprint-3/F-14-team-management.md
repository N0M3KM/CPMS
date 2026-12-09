# F-14 Supervisor team management

## Version history

| Version | Date | Change |
|---|---|---|
| 0.1 | 2026-12-09 | Proposed Sprint 3 follow-up for review. |
| 1.0 | 2026-12-09 | Scope approved for implementation. Track delivery in [Issue #78](https://github.com/N0M3KM/CPMS/issues/78). |

Sprint 3 follow-up from `ec85df51858e2d82a186a409a8fdacaabcf85c58`. Target base: `sprint-3-staging`.

Owner: Drarun Yookphan (@N0M3KM). Peer reviewer: Jinnakan Chaviengpob (@Jinnakan).

## Scope

A Supervisor can rename a supervised team and add or remove existing Student accounts from its roster on Team details. The existing one-team-per-student rule stays in effect. Adding a student who already belongs to a team returns a conflict, including when two supervisors try to enroll the same student concurrently. A Supervisor can find unassigned Student accounts to add. Team creation, deletion, supervisor reassignment, and account creation are outside this feature.

## Traceability

FR-14; BR-06, BR-07, BR-12; NFR-01, NFR-03, NFR-08, NFR-11.

Dependencies: F-01 authentication, F-02 team scope, F-06 seeded accounts and memberships, F-07 team detail.

## Implementation design

Use team-scoped write routes with strict request schemas. Return only the minimum data needed for candidate selection. Search only unassigned Student accounts and cap the result set. Enforce single-team membership with the existing database constraint. Remove the membership row only. Existing queries must check membership at request time. No schema migration is expected.

## Acceptance and verification

- **AC-111 / TEST-111**. A Supervisor can rename a supervised team and see the new name after a reload. Validate a trimmed name of 1–100 characters and preserve the existing unique-name constraint. Reject blanks and duplicates without changing the team.
- **AC-112 / TEST-112**. A Supervisor can add an existing unassigned Student and the student can access the team immediately. Reject duplicate membership, assignment to a second team, and accounts that are not Students. Two competing adds must create at most one membership.
- **AC-113 / TEST-113**. Removing a member revokes their access to that team on subsequent requests, including with an existing session. Preserve the student's account, past submissions, feedback, and grades.
- **AC-114 / TEST-114**. Use the authenticated session and supervised-team scope for all roster actions. Return 401 for missing/expired sessions, 403 for a Student attempting supervisor actions, and the same 404 for a foreign team and an unknown team. Do not return other teams' rosters or private account data.
- **AC-115 / TEST-115**. Browser verification: rename, add and remove via Team details, reload to confirm persistence, and show a recoverable validation or membership conflict. Verify that the student's team changes after a reload.

Use API and database integration tests for access, validation, conflicts and persistence. Use Playwright for the browser acceptance case. Record TDD red and green results before marking an acceptance criterion complete.
