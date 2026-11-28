# F-03 Create milestone

**Owner:** Drarun 1016 · **Reviewer:** Jinnakan 1010 · **Requirements:** FR-03, BR-03, BR-07 · **Depends on:** F-01, F-02, F-07 (team views)

## Behavior and workflow

A logged-in Supervisor opens a team they supervise and creates a milestone with a title, optional description and due date. The server checks the supervisor's scope, validates the fields, and inserts the milestone. The team page reloads and shows it with status `NOT_SUBMITTED`.

Rules (BR-03):
- Only the team's supervisor may create it.
- Title 5 to 100 characters; description 0 to 1000; `dueAt` an ISO date-time strictly in the future at creation. Optional `gracePeriodMinutes` is `0`, `15`, `30` or `60`, defaults to `0`, and is fixed at creation.
- The creator is recorded from the session.

Failure cases: bad length, missing title, invalid or past `dueAt`, malformed team ID (400); Student (403); team not supervised by this user or nonexistent (uniform 404); no session (401). Nothing is created on failure.

## UI

Team detail page, supervisor view: "New milestone" form with title, description, due date and time, a grace duration selector (None, 15, 30, or 60 minutes), inline validation, pending state, visible API errors. Students never see the form. The selector has a default option of None, which stores zero minutes.

## API

`POST /api/teams/:teamId/milestones` (team supervisor)

Request: `{ "title": string, "description"?: string, "dueAt": ISO datetime, "gracePeriodMinutes"?: 0 | 15 | 30 | 60 }`

201 response: `{ "id", "teamId", "title", "description", "dueAt", "gracePeriodMinutes", "submissionClosesAt", "createdAt", "status": "NOT_SUBMITTED" }`

Errors: 400 `VALIDATION_ERROR`, 401, 403, 404, 429.

## Data

Creates a `Milestone` row using the table, team foreign key and `(teamId, dueAt)` index from the F-06 foundation migration.

## Acceptance criteria

- **AC-17:** A team's supervisor creates a milestone with title at 5 and 100 characters, description up to 1000, and a future `dueAt`. Each allowed grace duration is persisted with the session user as creator and the milestone appears in the team list. An omitted duration is stored as zero.
- **AC-18:** Title outside 5 to 100, description over 1000, missing title, invalid date, malformed team ID, or invalid grace value returns 400 with no creation. Reject strings, `null`, and numbers outside the allowed set.
- **AC-19:** A `dueAt` that is in the past or equal to now returns 400 with no creation.
- **AC-20:** A Student calling the endpoint gets 403 with no creation (BR-07).

- **AC-100:** The additive migration defaults pre-existing and seeded milestones to zero, preserves linked data, and rejects unsupported grace values in SQL (TEST-100).

A Supervisor of another team gets the uniform 404 (AC-11).

Tests: TEST-17 to TEST-20, TEST-42 (E2E), and TEST-100 (migration) in the [STS](sts.md).

## Version history

| Date | Change |
|---|---|
| 2026-11-06 | Recorded that F-03 uses the milestone schema already installed by F-06. |
| 2026-11-28 | CR-01 proposed. Versioned BR-03, create API and AC-17/18 for configurable grace. |
