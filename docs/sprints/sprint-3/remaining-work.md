# Sprint 3 remaining work and final readiness

Version 1.0, 2026-12-02. Documentation revision requested by the user. Targets are proposed; statuses reflect the reviewed branch, not new execution.

| ID | Work and impact | Owner | Target | Status / next action |
|---|---|---|---|---|
| S3-01 | Integrate released CR-01 into Sprint 3 | Drarun; Jinnakan reviews | Dec 3 | Integrated in staging at 49a63b3 via PR #74 |
| S3-02 | FR-11 progress board and report | Drarun; Jinnakan reviews | Dec 5 | Implemented and verified locally. Peer review, CI and integration pending. See [F-11 verification](evidence/F-11-verification.md). |
| S3-03 | F-12 final verification and peer-review chain | Jinnakan; Drarun reviews | Dec 6 | OPEN: run final checks; locate/record substantive review; confirm search-window interpretation |
| S3-04 | CF-01 live independent retest and O-02 investigation | Both; named external tester | Dec 9 | OPEN: recover original Lab 6 cases, investigate, retest affected journeys, record expected/actual/version |
| S3-05 | Final FR/BR/NFR results matrix and consistent specifications | Both | Dec 9 | OPEN: reconcile released SRS/SDS/contracts with code; populate actual file/test/result/version fields |
| S3-06 | Final regression, security, NFR measurements and DoD | Both | Dec 10 | OPEN: record final commands/counts/skips and compare results to targets |
| S3-07 | Release, GCP version, durable data and clean setup | Both | Dec 10 | OPEN: reviewed main release, tag/commit, pipeline evidence, authenticated retrieval before/after redeploy |
| S3-08 | Final PDF and joint demonstration video | Both | Dec 12 | OPEN: compile Parts A-E, full appendices, page navigation, contribution/AI statement, video link/timestamps |
| S3-09 | F-13 UI refresh across all role screens | Drarun; Jinnakan reviews (proposed) | Replan before implementation against Dec 13 deadline | CONTRACT ONLY: agree visual references, approve scope, implement on feature/13-ui-refresh, verify TEST-105 to 110 and independent retests |

## Limitations and debt to carry into the final register

| Item | Impact | Owner | Required next action |
|---|---|---|---|
| Search window of 1,000 matching scoped milestones | Later rows unreachable; totals bounded | Drarun | Confirm approved interpretation; disclose in UI/PDF; revise implementation if full search is required |
| In-memory per-process rate limits | Restart resets limits; multiple instances do not share counters | Jinnakan | Assess final deployment topology and disclose; test configured limits |
| Image includes development dependencies | Larger image/deployment footprint | Jinnakan | Record impact and future reduction work |
| Pre-Sprint-2 rollback compatibility | Old code cannot assume one submission per milestone after revision migration | Drarun | Document supported rollback/roll-forward and backup approach without destructive experiments |

Each final defect record must include source, severity, affected requirements, owner, fix commit, tester, retest commit and any blocker. Close defects or UAT items using evidence for the assessed version.
