# F-07 Scoped views and progress

**Owner:** Jinnakan 1010 · **Reviewer:** Drarun 1016 · **Requirements:** FR-07, BR-06, NFR-04, NFR-05 · **Depends on:** F-01, F-02

## Behavior and workflow

Students see their one team: members, supervisor, milestones with status, and each milestone's submission and feedback. Supervisors see their assigned teams with a per-milestone progress summary and can open any milestone of those teams. All queries include the team scope, so another team's rows are never loaded.

Computed milestone status precedence is `REVIEWED`, `SUBMITTED`, `CLOSED`, `OVERDUE`, `NOT_SUBMITTED`. An open milestone with no submission is `OVERDUE` only after `submissionClosesAt`.

Boundary cases: a Student with no team, or a Supervisor with no teams, sees an empty state; an open unsubmitted milestone at exactly `submissionClosesAt` is still `NOT_SUBMITTED`.

Next due is the `NOT_SUBMITTED` milestone with the earliest `submissionClosesAt`, with ties broken by ID. It is `null` when no milestone qualifies.

## UI

- Student home: team name, members, supervisor name, milestone list with status badges and due dates.
- Supervisor home: assigned teams, each with counts per status and next due milestone.
- Team detail: milestones list; supervisors see the create form (F-03).
- Milestone detail: description, scheduled due time, final cutoff when grace is enabled, submission (F-04), feedback (F-05).
- Loading, empty, error and success states on every data view.

## API

| Call | Access | Response |
|---|---|---|
| `GET /api/teams` | Authenticated | `{teams:[{id,name,supervisor:{id,name},members:[{id,name}],progress:{notSubmitted,submitted,reviewed,overdue,closed},nextDue}]}` scoped to the user. `nextDue` is `{id,title,dueAt,submissionClosesAt}` or `null`. |
| `GET /api/teams/:teamId` | Team member or team supervisor | Team with `milestones:[{id,title,dueAt,submissionClosesAt,status}]` |
| `GET /api/milestones/:milestoneId` | Team member or team supervisor | Milestone with `submissionClosesAt`, `submission` and its `feedback`, or `null` |

Out-of-scope or nonexistent IDs return the uniform 404. Responses use whitelisted DTOs.

## Data

No new entities. Read queries only.

## Acceptance criteria

- **AC-35:** A Student's `GET /api/teams` returns only their own team; team, milestone and detail reads return only that team's data (BR-06).
- **AC-36:** A Supervisor's `GET /api/teams` returns only supervised teams with correct progress counts and the next eligible milestone by final cutoff then ID, and can open their milestones. Another supervisor's team is a uniform 404.
- **AC-37:** An open unsubmitted milestone is `NOT_SUBMITTED` through the final cutoff and `OVERDUE` one millisecond later. Submitted, reviewed and manually closed milestones use existing precedence.
- **AC-38:** Empty states render for a user with no data; loading, error and success states exist on every data view.
- **AC-39:** Palette token contrasts are documented and body and button text meet 4.5:1 (NFR-04).
- **AC-40:** Local seeded response timing is recorded and typical responses are under 500 ms (NFR-05).
- **AC-41:** Role-inappropriate actions are hidden in the UI and direct API calls remain denied.

- **AC-101:** Authorized users see both the scheduled due time and the final cutoff on milestone detail when grace is enabled. Work submitted during grace remains visible after reload.

Tests: TEST-35 to TEST-41, TEST-42, TEST-43, and TEST-101 in the [STS](sts.md).

## Version history

| Date | Change |
|---|---|
| 2026-11-06 | Documented the additive `nextDue` field and the status filter used by the supervisor dashboard. |
| 2026-11-25 | Sprint 2 additions (approved baseline change D-23): milestone detail gains `closedAt` and `revisions[]` (the `submission` key set is unchanged); milestone status can be `CLOSED`; team `progress` gains `closed`. See [F-08](../sprint-2/F-08-revisions.md), [F-09](../sprint-2/F-09-milestone-management.md), [F-10](../sprint-2/F-10-grades.md). |
| 2026-11-28 | CR-01 proposed. Revised AC-36/37, scoped read data and next-due selection. |
