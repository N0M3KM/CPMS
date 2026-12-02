# F-11 Progress board and reports

**Owner:** Drarun 1016 · **Reviewer:** Jinnakan 1010 · **Requirements:** FR-11, BR-06 · **Depends on:** F-07, F-08, F-09, CR-01 · **Status:** implemented locally on feature/11-progress-board. Peer review and final release acceptance are pending.


**Version:** 1.3 (implementation revision, 2026-12-02)

The CPMS requester authorized F-11 implementation on 2026-12-02. F-11 was deferred for Deliverable 2 and is included in final delivery. Issue #55 tracks the feature.

## Behavior and workflow

A signed-in user opens the progress board. A Supervisor sees one row for each team they supervise. A Student sees one row for the team they belong to. Each row counts that team's milestones by computed status. A summary block adds the counts of the rows shown. The board is read-only.

Rules:
- BR-06: the team scope is part of the database query, before any counting. Counts are never computed over all teams and filtered afterward. No other team's ID, name or count appears in any response.
- Status uses the shared computation from F-07, F-09 and released CR-01. Precedence: `REVIEWED`, `SUBMITTED`, `CLOSED`, `OVERDUE`, `NOT_SUBMITTED`. `now` comes from the injectable clock. For an open milestone without a submission, `submissionClosesAt = dueAt + gracePeriodMinutes * 60,000 ms`; overdue means `now > submissionClosesAt`. Equality is on time. Zero grace preserves the original deadline rule. Reuse the released cutoff helper.
- Revisions (F-08): the status is read from the current revision, the one with the highest `revisionNo`. A milestone that was reviewed and then revised counts as `submitted` until the new revision has feedback.
- Deadlines and closing (F-09): the status uses the current `dueAt` and `closedAt`. A closed milestone with no submission counts as `closed`, even when its `dueAt` has passed. A closed milestone with a submission counts as `submitted` or `reviewed`. A past-due milestone with a submission is never `overdue`.
- Each milestone is counted once, in exactly one status. For a team, `total` is the sum of its five counts and equals the number of its milestones. For the response, `totals` is the sum of the rows shown.
- The summary report in this contract is the `totals` block of the same response. No separate report route and no export file are defined here.

Empty states are not errors. A Student with no team, a Supervisor with no teams, and a team with no milestones all return 200 with zero counts.

Failure cases: missing, expired or revoked session (401), unexpected query parameters after authentication (400), and rate limit (429). Both roles may call the endpoint. It takes no team ID.

## UI

The Progress page is reachable from the signed-in navigation for both roles.
- Supervisor: a table with one row per supervised team (team name linking to the F-07 team detail), one column per status (Not submitted, Submitted, Reviewed, Overdue, Closed), a total column, and a summary row.
- Student: the same layout with the one team and no other rows.
- Loading, empty, error and success states. The empty state reads as zeros and does not look like an error.
- Status labels match F-07 and F-09, including "Closed".

## API

`GET /api/progress` (any authenticated user, scoped to the user's teams). No query parameters.

200 response:

```
{
  "teams": [
    { "id", "name", "supervisor": {"id","name"},
      "progress": {"notSubmitted","submitted","reviewed","overdue","closed"},
      "total" }
  ],
  "totals": {"notSubmitted","submitted","reviewed","overdue","closed","total"}
}
```

Teams are ordered by name, then ID. All counts are integers of 0 or more. The response is a whitelisted DTO and is sent with `Cache-Control: no-store`, as the F-07 views are. With no teams in scope the response is `{ "teams": [], "totals": { all zeros } }`.

Errors: 400, 401, 429.

## Data

No new entities, columns or migrations. Read queries only, over `Team`, `Milestone`, `Submission` (current revision), `Feedback` and `Milestone.closedAt`.

### No change needed

- `GET /api/teams`, `GET /api/teams/:teamId` and `GET /api/milestones/:milestoneId` and their `progress` and `nextDue` fields (F-07, with `closed` from F-09).
- The milestone status function and its precedence.
- Roles, sessions, the uniform 404 and the error envelope.
- The write routes of F-03 to F-10. F-11 adds no write route.
- F-12 search and filter, which is a separate route.

## Acceptance criteria

- **AC-73:** A Supervisor's `GET /api/progress` lists exactly the teams they supervise (for seed data, S1 gets Teams A and B and not Team C). Each team shows counts for `notSubmitted`, `submitted`, `reviewed`, `overdue` and `closed`.
- **AC-74:** A Student's `GET /api/progress` returns only their own team (for seed data, A1 gets Team A only), and no other team's ID, name or count appears.
- **AC-75:** For every team, the five counts add up to `total` and to the number of that team's milestones. `totals` equals the sum of the rows in `teams`, for each status and for `total`.
- **AC-76:** Counts follow status precedence. An open milestone with no submission counts as `overdue` only when now is strictly after submissionClosesAt; equality is on time. A closed milestone with no submission counts as `closed`. A closed or past-cutoff milestone with a submission counts as `submitted` or `reviewed`. A reviewed milestone with a newer revision counts as `submitted`.
- **AC-77:** A Student with no team, a Supervisor with no teams, and a team with no milestones each return 200 with zero counts and an empty or zero-valued row, not 404 or an error.
- **AC-78:** Creating, submitting to, reviewing or closing a milestone in a team outside the caller's scope (for seed data, Team C for A1 and S1) changes no value in the caller's response, and the response never contains that team's ID or name.

Tests: TEST-73 to TEST-78 and TEST-102 to TEST-104 in the Sprint 3 [STS](sts.md). See [local implementation evidence](evidence/F-11-verification.md) for results and outstanding release checks.

## Final-delivery acceptance additions

- **AC-102:** With grace values 0, 15, 30 and 60, board, team detail, milestone detail and search agree at dueAt, at submissionClosesAt and 1 ms afterward. Closing, a new revision, feedback and extending a deadline update counts on refresh. After app restart, a fresh authenticated request retrieves the persisted records and correct counts for the controlled clock.
- **AC-103:** Both roles reach Progress through navigation, read labelled counts/totals, open a permitted team and return. Cover loading, no teams, a team without milestones, recoverable failure/retry and expired-session sign-in. Keyboard navigation works, counts use text as well as color, and body/button contrast meets NFR-04 (4.5:1).
- **AC-104:** Missing, expired and revoked sessions return 401 without counts. After authentication, unexpected or repeated query parameters return 400 VALIDATION_ERROR; the endpoint accepts no parameters. Responses use whitelisted fields and Cache-Control: no-store. Errors contain no hash, session, SQL or stack. Foreign-team changes never affect visible counts. Both roles may read; 403 is not an expected result for this endpoint.

Report scope is the per-team counts and totals above; CSV/PDF exports and grade analytics require an approved scope change. Count every milestone in scope; F-12's search-window cap does not apply to this board. Acceptance requires recorded teammate review, integration, final-version verification and [final-delivery evidence](../../final-delivery.md).

## Version history

| Version | Date | Change |
|---|---|---|
| 1.3 | 2026-12-02 | Implement the Progress API and page. Align the failure cases with AC-104 and record verification. |
| 1.2 | 2026-12-02 | Require F-11 for final delivery; align cutoff with released CR-01; add AC-102 to AC-104 for integration, browser workflow and security. No execution claimed. |
| 1.1 | 2026-11-26 | STS now names the endpoint and assigns concrete fixtures and assertions. AC-73 to AC-78 remain planned. |
| 1.0 | 2026-11-25 | Initial contract for F-11, status planned. No implementation in Deliverable 2. |

## Final review record

Owner: Drarun (N0M3KM). Peer reviewer: Jinnakan. Final contract acceptance is pending. Record the reviewer, date, exact contract commit and substantive review URL in the [decision register](decisions.md). Record D-21/D-22 approvals there and update their SRS status cells; no pending decision is approved by this text.
