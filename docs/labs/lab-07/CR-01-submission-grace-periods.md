# CPMS Lab 7 CR-01 Configurable submission grace periods

**Status.** Selected on 28 November 2026. The course announcement waived instructor and TA approval for Lab 7 change requests. Private course evidence L7-A01 was supplied on 28 November 2026. The exact posting date and time are unknown. Jinnakan approved the revised contract and D-16 on 28 November 2026. [Renewed peer review](https://github.com/N0M3KM/CPMS/pull/68#pullrequestreview-6098743966) · [Issue #57](https://github.com/N0M3KM/CPMS/issues/57)

## Baseline and purpose

Sprint 1 BR-02 accepts a first submission at or before the scheduled milestone due time and returns `409 DEADLINE_PASSED` immediately afterward. Give the assigned supervisor the option to allow a short buffer for upload or connectivity delays while keeping the scheduled due time visible. Sprint 2 subsequently added revisions and manual milestone closure. Both submission routes must use the same cutoff on the current release. [Sprint 1 tag](https://github.com/N0M3KM/CPMS/tree/sprint-1-release) · [Sprint 2 release PR #63](https://github.com/N0M3KM/CPMS/pull/63)

## Versions

| Reference | Commit | Evidence |
| --- | --- | --- |
| Sprint 1 tagged baseline | `49fdd15` (`sprint-1-release`) | BR-02 closes first submissions at `dueAt`, inclusive. |
| Lab 6 corrective release | `94aeba7` | PR #47 and corrective deployment recorded. Final independent acceptance was not documented in the available Lab 6 evidence. |
| Sprint 2 release and deployed pre-change reference | `9178d840c2433f6e0e648db6c9981077faf250c0` | PR #63 added revisions, due-date edits, manual closure and grades. Live `/api/version` matched on 28 November. [`sprint-2-release`](https://github.com/N0M3KM/CPMS/tree/sprint-2-release) pins this release. |
| Contract branch base | `14e129b` | Sprint 3 contracts from PR #66. Changes since the Sprint 2 release were documentation only. |
| Actual pre-change source for RED | `416f248` | PR #68 had merged the approved CR-01 contract. The server, client, and E2E files match the deployed `9178d84`. The test and fixture migration were then committed in `337ddb0` with the original application logic. |
| Lab 7 staging base | `4de11b4` | Includes F-12 PR #67 and the other work identified in the release notes. |
| GREEN reference | `80f6936` | PR #70 head at the original review. The designated TEST-24 case passed and was also covered by the local and CI suites. [Implementation evidence](CR-01-implementation-evidence.md) |

## Proposed contract

1. **Configure at creation.** An assigned Supervisor chooses `0`, `15`, `30`, or `60` minutes on the new milestone form. Default to `0`. The existing create endpoint accepts an optional integer `gracePeriodMinutes` and persists it. Any other value, including a string, a decimal outside the allowed values, or `null`, gets `400 VALIDATION_ERROR` with no insert. `PATCH /api/milestones/:id` rejects `gracePeriodMinutes` with `400 VALIDATION_ERROR` and makes no edit, including when the same request contains a valid field (AC-98 / TEST-98). Current title, date, role, and team validation still applies.

2. **Calculate and enforce one cutoff.** Compute `submissionClosesAt = dueAt + gracePeriodMinutes × 60,000 ms` using absolute instants. The server compares its injected clock to that cutoff, inclusive. With 30 minutes, a milestone due at 14:00 Bangkok (07:00 UTC) accepts valid work at 14:30:00.000 (07:30:00.000 UTC) and rejects it at 14:30:00.001 (07:30:00.001 UTC) with `409 DEADLINE_PASSED` and no write. A zero-minute duration accepts at `dueAt` and rejects at `dueAt + 1 ms`. Current first-submission uniqueness and Sprint 2 revision limits and history continue to apply.

3. **Expose the rule in scoped views.** The milestone's scheduled `dueAt` stays visible. Return `submissionClosesAt` in scoped milestone read data. Display one additional “Submissions close” timestamp on milestone detail when grace is enabled (AC-101 / TEST-101). An open unsubmitted milestone remains `NOT_SUBMITTED` up to the final cutoff and becomes `OVERDUE` afterward. Submit and revise controls use `submissionClosesAt` and existing eligibility checks. The browser clock only informs the UI, and the server clock determines acceptance. `nextDue` picks the `NOT_SUBMITTED` milestone with the earliest final cutoff, breaking ties by ID. The existing status precedence continues to apply to submitted, reviewed and manually closed milestones.

4. **Protect existing data and lifecycle rules.** Add a non-null Prisma integer column with default `0` and put the allowed-values `CHECK` in the SQL migration (AC-100 / TEST-100). The previous application can read and write the expanded schema with the default in place. Rolling back the app restores the original deadline behavior while stored grace settings remain available for a redeploy. Existing milestones retain their deadline behavior and existing submission, feedback and grade history. A valid Sprint 2 due-date edit recomputes the cutoff with the stored duration. Manual closure takes precedence over grace and still rejects new work with `409 MILESTONE_CLOSED`. The existing transaction, row lock, session and team checks enforce the rule. With valid input, anonymous callers get `401`, the wrong role gets `403`, and cross-team access gets the uniform `404`.

## Impact and test evidence

| Area | Contract and code impact | Verification |
| --- | --- | --- |
| Create and persist | SRS BR-03, F-03 AC-17/18 and System SDS data/API sections. `NewMilestoneForm.tsx`, `server/src/milestones/routes.ts`, and `server/prisma/`. | Extend TEST-17/18 for valid values, omitted default, bad input, reload and no insert on rejection. Verify a migrated pre-existing milestone gets `0` and preserves its original cutoff. Retain TEST-20 and cross-team access. |
| First submission | SRS BR-02, F-04 AC-24 and System SDS date/API conventions. `server/src/domain/deadline.ts`, `server/src/submissions/policy.ts` and `service.ts`. | Extend TEST-24 with fixed-clock cases at `dueAt`, `dueAt + 1 ms`, final cutoff, and cutoff +1 ms. Include zero grace and no row after rejection. Retain duplicate and team-scope coverage. |
| Status, views and next due | F-07 AC-36/37 and System SDS UI/API conventions. `server/src/views/status.ts`, `views/routes.ts` and `ScopedViews.tsx`. | Extend TEST-36/37 for open grace, expiry, status precedence and two outstanding milestones whose cutoff order differs from their scheduled due order. Use one creation-to-submission browser journey with a reload and visible cutoff. |
| Current release dependencies | F-08 and F-09 share the submission deadline and lifecycle. `server/src/submissions/revision.ts` consumes the cutoff and `server/src/milestones/manage.ts` continues to manage the scheduled date and closure. D-16 and BR-08 were approved in PR #59. Jinnakan approved the revised cutoff in PR #68 on 28 November 2026. F-12 PR #67 precedes CR-01 implementation. Its filter must use the shared cutoff-aware status (AC-99 / TEST-99). F-11 is contract-only and will use that same status when implemented. | Revise TEST-46 for revision cutoff and retain the revision cap/history. Regress TEST-60/63 and close/submit ordering. Exercise F-12 status filtering before and after the final cutoff, including a foreign team, and retain the scan cap and ordering regressions. |
| Authentication and sessions | Existing session and role guards are reused. | Run applicable F-01/F-02 regression checks. |
| Feedback and grades | The cutoff gates submissions and revisions. Feedback and grading on the current revision stay available after cutoff and manual closure under existing rules. | Retain TEST-93. |
| Seed data | Existing seed rows use the default `0`. No new seed data is needed. | Verify legacy and seeded rows in TEST-100. |

## Additional acceptance criteria

| ID | Expected outcome | Test |
| --- | --- | --- |
| AC-98 | PATCH rejects grace with `400` and leaves all fields intact. | TEST-98 |
| AC-99 | F-12 search uses the shared cutoff-aware status and retains team scope. | TEST-99 |
| AC-100 | Existing and seeded rows default to zero. Linked data persists. SQL rejects unsupported durations. | TEST-100 |
| AC-101 | Authorized users see both timestamps. Work submitted during grace remains visible after reload. | TEST-101 |

## Old and new specification text

| IDs | Baseline text in brief | CR-01 revision |
| --- | --- | --- |
| BR-02, AC-24, TEST-24 | Submit through `dueAt`, inclusive. | Submit through `submissionClosesAt`, inclusive. Regress zero grace. |
| BR-03, AC-17/18, TEST-17/18 | Create with title, optional description and future `dueAt`. Reject invalid input. | Add optional grace values and validate allowed durations. |
| AC-36/37, TEST-36/37 | Scope progress to authorized teams. An open, unsubmitted milestone becomes overdue just after `dueAt`. | Align progress, overdue status and next due with the final cutoff. |
| D-16, BR-08, AC-46, TEST-46 | A team member can revise on an open milestone through `dueAt`, subject to the five-version limit. | Use the final cutoff and retain the limit. Renewed teammate approval recorded in PR #68 on 28 November 2026. |

**RED/GREEN evidence.** The designated TEST-24 case uses a 30-minute grace period and a valid submission from a team member at `dueAt + 1 ms`. With the fixture migration and original application logic it returned `409 DEADLINE_PASSED`. The same assertion passed on the implementation and verified persistence. [Commands, version chain, and run output](CR-01-implementation-evidence.md)

**Release scope.** The changes apply to a single per-milestone deadline policy. The scheduled due date and configurable buffer cover both the original first submission and current revisions. Changes to grace after creation, new revision or grading policies, and new notification or reporting features are outside this request.

A release from `lab7-staging` to `main`, after PR #70 is integrated, would include Sprint 3 documentation (#66), the CR-01 contract (#68), separate security work (#69), F-12 search (#67), and the CR-01 implementation (#70). F-12 is an AC-99 dependency. PR #69 is independent of CR-01. [Lab 7 release notes](release-notes.md)

## Version history

| Date | Change |
| --- | --- |
| 25 November 2026 | Drafted three alternatives for the original approval workflow. |
| 28 November 2026 | Replaced the alternatives with one submission deadline change. |
| 28 November 2026 | PR #68 review revision. Recorded the waiver, baseline versions, cross-feature impacts and traceable verification. |
| 28 November 2026 | Recorded renewed peer approval of D-16 in PR #68, clarified `nextDue` and aligned AC-100/101 with the feature specifications. |
| 28 November 2026 | Recorded the RED and GREEN versions and separated the CR-01 change from other work in the Lab 7 release candidate. |
