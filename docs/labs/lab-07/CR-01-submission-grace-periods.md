# CPMS Lab 7 CR-01 Configurable submission grace periods

**Status — Selected for Lab 7 on 28 November 2026.** The instructor/TA approval step is waived per the course update relayed by the team. The revised contract and test specification still need teammate review before implementation. [GitHub issue #57](https://github.com/N0M3KM/CPMS/issues/57)

## Baseline and purpose

Sprint 1 BR-02 accepts a first submission at or before the scheduled milestone due time and returns `409 DEADLINE_PASSED` immediately afterward. Give the assigned supervisor the option to allow a short buffer for upload or connectivity delays while keeping the scheduled due time visible. Sprint 2 subsequently added revisions and manual milestone closure. Both submission routes must use the same cutoff on the current release. [Sprint 1 tag](https://github.com/N0M3KM/CPMS/tree/sprint-1-release) · [Sprint 2 release PR #63](https://github.com/N0M3KM/CPMS/pull/63)

## Proposed contract

1. **Configure at creation.** An assigned Supervisor chooses `0`, `15`, `30`, or `60` minutes on the new milestone form. Default to `0`. The existing create endpoint accepts an optional integer `gracePeriodMinutes` and persists it. Any other value, including a string, a decimal outside the allowed values, or `null`, gets `400 VALIDATION_ERROR` with no insert. The choice is fixed at creation. Current title, date, role, and team validation still applies.

2. **Calculate and enforce one cutoff.** Compute `submissionClosesAt = dueAt + gracePeriodMinutes × 60,000 ms` using absolute instants. The server compares its injected clock to that cutoff, inclusive. With 30 minutes, a milestone due at 14:00 Bangkok accepts valid work at 14:30:00.000 and rejects it at 14:30:00.001 with `409 DEADLINE_PASSED` and no write. A zero-minute duration accepts at `dueAt` and rejects at `dueAt + 1 ms`. Current first-submission uniqueness and Sprint 2 revision limits and history continue to apply.

3. **Expose the rule in scoped views.** The milestone's scheduled `dueAt` stays visible. Add the final cutoff to milestone read data and show it when grace is enabled, with an indication on detail during the open grace period. An open unsubmitted milestone remains `NOT_SUBMITTED` up to the final cutoff and becomes `OVERDUE` afterward. Submit and revise controls use the final cutoff and existing eligibility checks. `nextDue` picks the eligible unsubmitted milestone with the earliest final cutoff, breaking ties by ID. The existing status precedence continues to apply to submitted, reviewed and manually closed milestones.

4. **Protect existing data and lifecycle rules.** Add a non-null integer column with default `0` and an allowed-values check through an additive Prisma migration. Existing milestones retain their deadline behavior and existing submission, feedback and grade history. A valid Sprint 2 due-date edit recomputes the cutoff with the stored duration. Manual closure takes precedence over grace and still rejects new work with `409 MILESTONE_CLOSED`. The existing transaction, row lock, session and team checks enforce the rule. With valid input, anonymous callers get `401`, the wrong role gets `403`, and cross-team access gets the uniform `404`.

## Impact and test evidence

| Area | Contract and code impact | Verification |
| --- | --- | --- |
| Create and persist | SRS BR-03, F-03 AC-17/18 and System SDS data/API sections. `NewMilestoneForm.tsx`, `server/src/milestones/routes.ts`, and `server/prisma/`. | Extend TEST-17/18 for valid values, omitted default, bad input, reload and no insert on rejection. Verify a migrated pre-existing milestone gets `0` and preserves its original cutoff. Retain TEST-20 and cross-team access. |
| First submission | SRS BR-02, F-04 AC-24 and System SDS date/API conventions. `server/src/domain/deadline.ts`, `server/src/submissions/policy.ts` and `service.ts`. | Extend TEST-24 with fixed-clock cases at `dueAt`, `dueAt + 1 ms`, final cutoff, and cutoff +1 ms. Include zero grace and no row after rejection. Retain duplicate and team-scope coverage. |
| Status, views and next due | F-07 AC-36/37 and System SDS UI/API conventions. `server/src/views/status.ts`, `views/routes.ts` and `ScopedViews.tsx`. | Extend TEST-36/37 for open grace, expiry, status precedence and two outstanding milestones whose cutoff order differs from their scheduled due order. Use one creation-to-submission browser journey with a reload and visible cutoff. |
| Current release dependencies | F-08 and F-09 share the submission deadline and lifecycle. `server/src/submissions/revision.ts` consumes the cutoff and `server/src/milestones/manage.ts` continues to manage the scheduled date and closure. Any merged F-11/F-12 status consumer must use the same computed status. | Revise TEST-46 for revision cutoff and retain the revision cap/history. Regress TEST-60/63 and close/submit ordering. If search or the board is in the chosen base, verify grace milestones use the same status there. |

**RED/GREEN evidence.** Use a seeded milestone with a 30-minute duration and an eligible student with otherwise valid input at `dueAt + 1 ms`. The fixture may provision the additive schema and populate it directly while leaving the old submission implementation in place. RED must show the old deadline rule returning `409 DEADLINE_PASSED` where the new case expects `201`, rather than a rejected create field or a broken fixture. Run the same test after the rule change and verify persistence. Record commits, commands and outcomes separately.

**Release scope.** The changes apply to a single per-milestone deadline policy. The scheduled due date and configurable buffer cover both the original first submission and current revisions. Changes to grace after creation, new revision or grading policies, and new notification or reporting features are outside this request.

## Version history

| Date | Change |
| --- | --- |
| 25 November 2026 | Drafted three alternatives for the original approval workflow. |
| 28 November 2026 | Replaced the alternatives with one change to the submission deadline rule. Recorded the course update waiving instructor/TA approval and the Sprint 2 dependencies. |
