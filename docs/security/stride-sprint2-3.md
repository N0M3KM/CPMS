# CPMS STRIDE threat review: Sprint 2 and Sprint 3 surface

**Version:** 1.1 · **Date:** 2026-11-28 (1.1: review of PR #69: SEC-03b revision case covers a missing Origin, production CSP check made reproducible, scan cap cites AC-96 / TEST-96 pending PR #67) · **Scope:** the routes and data added after Sprint 1: revisions (F-08), milestone edit and close (F-09), grades (F-10), search (F-12, PR #67), and the Lab 7 grace period (CR-01, PR #68, not implemented yet). Sprint 1 threats are in the [security test plan](../security-test-plan.md) (SEC-01 to SEC-20).
**Related:** [SRS](../srs.md) NFR-01 to NFR-12 · [Sprint 2 STS](../sprints/sprint-2/sts.md) · [Sprint 3 STS](../sprints/sprint-3/sts.md) · [Change register](../sprints/sprint-2/change-register.md)

Method: STRIDE per data flow (browser to API, API to PostgreSQL), each threat mapped to the control that stops it and the test that proves it. A row without a test is a known limitation, not a pass. Tested on `sprint-3-staging` (`14e129b`) plus this branch.

## Data flows in scope

| Flow | Routes |
|---|---|
| Student writes | `POST /api/milestones/:id/submission`, `POST /api/milestones/:id/revisions` |
| Supervisor writes | `PATCH /api/milestones/:id`, `POST /api/milestones/:id/close`, `POST /api/submissions/:id/feedback`, `POST /api/submissions/:id/grade` |
| Reads | `GET /api/milestones/:id` (revisions, grades, `closedAt`), `GET /api/teams`, `GET /api/search` (F-12) |

## Threats, controls and evidence

| STRIDE | Threat | Control | Evidence | Result |
|---|---|---|---|---|
| Spoofing | A request claims another user (body `submittedById`, `supervisorId`) | Identity and role come only from the server session; strict Zod schemas reject unknown fields | TEST-50 (revision body fields), TEST-68 (grade body fields), AC-06, AC-15 | Covered |
| Spoofing | Stolen or forged session cookie | Opaque session ID, expiry, rotation on login, `httpOnly`, `SameSite=Lax`, `Secure` in production | AC-04, AC-06 (SEC-07, SEC-09, SEC-10) | Covered (Sprint 1) |
| Tampering | Cross-site request makes a signed-in user edit, close, grade or submit | Origin check on every state-changing method; foreign or missing Origin gets 403 before any handler | **SEC-03b** `server/tests/origin-new-routes-db.test.ts` (6 tests); mutation check `origin-mutation-red.txt` (check disabled: 5 tests fail) | Covered (new) |
| Tampering | Client sets `revisionNo`, `closedAt` or a score outside 0 to 100 | Server computes them; strict schemas; database CHECK constraints (revision 1 to 5, score 0 to 100) | TEST-48, TEST-50, TEST-68, schema tests | Covered |
| Tampering | Race slips a submission, revision, feedback or grade past a close or onto an old version | Milestone row lock in submit, revise, feedback and grade; conditional writes for edit and close | TEST-49, TEST-89, TEST-54b, TEST-87b, TEST-47b (mutation check `lock-mutation-red.txt`) | Covered |
| Repudiation | Who closed a milestone, or who changed its title or due date | `closedAt` is stored; edits overwrite the row | None | **Limitation L-S1:** no `closedBy` and no edit history. A student cannot prove a deadline was moved. Submissions, feedback and grades keep author and time |
| Information disclosure | Another team reads milestones, revisions or grades | Team scope inside every query; uniform 404 identical to a missing ID | TEST-51, TEST-58, TEST-69, TEST-70, TEST-95 | Covered |
| Information disclosure | Search totals or pages reveal other teams | Scope is part of the query before filters, counts and paging | TEST-81, TEST-83 (PR #67) | Covered once PR #67 merges |
| Information disclosure | Errors leak stack traces or SQL; private pages cached | Safe error envelope; `Cache-Control: no-store` on reads | AC-12; acceptance script check 5; ZAP baseline (no leak alerts) | Covered |
| Denial of service | Request bursts, huge search scans, unbounded versions | 100 requests per minute per address (production cannot raise it), search scans at most 1000 rows, 5 versions per milestone, body size cap | Config tests (BASE-07), AC-96 / TEST-96 (1,000-row scan cap, in PR #67), TEST-48, AC-16 | Covered for versions, request rate and body size; the search scan cap is covered once PR #67 merges |
| Elevation of privilege | Student edits, closes or grades; supervisor revises | Role guard before the team check on every route | Route matrix in `security.test.ts`, TEST-51, TEST-58, TEST-70 | Covered |
| (CR-01, planned) Tampering | Client sends `gracePeriodMinutes` on edit to extend its own cutoff | Value fixed at creation; PATCH schema must reject the field | To add with the CR-01 implementation | Open: review comment on PR #68 |

## OWASP ZAP baseline scan (passive)

Run on 2026-11-28 against a local build of this branch (`http://localhost:3060`, built client, synthetic data), not the live site. Unauthenticated spider only, so it covers the public pages, the built assets and response headers, not the signed-in routes. Reports: `zap/zap-baseline.html`, `zap/zap-baseline.json`.

Result before the header fix: **0 failures, 7 warnings, 61 rules passed.** After the fix (`zap/zap-baseline-after.*`): **0 failures, 5 warnings, 63 passed**; the remaining warnings are the accepted or false-positive rows below.

| ZAP alert | Risk | Assessment | Action |
|---|---|---|---|
| CSP: wildcard directive (`font-src 'self' https: data:`) and `style-src 'unsafe-inline'` (10055) | Medium | Real but low impact. The values were the Helmet defaults. The client has no inline styles and no external fonts | **Fixed:** `font-src 'self'`, `style-src 'self'` (SEC-17b, red then green: `headers-red.txt`, `headers-green.txt`). The production CSP was checked against the built client served by Express with `tools/security/csp-browser-check.mjs` (`headers-browser-check.txt`, exact commands included); the Playwright journeys run through Vite and do not receive it |
| Permissions-Policy header not set (10063) | Low | The app needs no camera, microphone or location | **Fixed:** `camera=(), microphone=(), geolocation=(), payment=(), usb=()` (SEC-17b) |
| Cross-Origin-Embedder-Policy missing (90004) | Low | Needed only for cross-origin isolation, which the app does not use | Accept, recorded |
| Timestamp disclosure (10096) | Low | A number inside the minified React bundle, not a server time | False positive |
| Suspicious comments (10027) | Informational | Text inside React's own bundle | False positive |
| Storable and cacheable content (10049) | Informational | Hashed static assets are meant to be cached; API reads send `no-store` | Accept |
| Modern web application (10109) | Informational | Notes a single-page app | None |

## Summary

No STRIDE category is uncovered for the Sprint 2 and Sprint 3 surface except repudiation of milestone edits and closes (L-S1), recorded as a known limitation for the readiness review. New evidence: SEC-03b with a mutation check, and the ZAP baseline. The two header findings (CSP, Permissions-Policy) are fixed with test SEC-17b and confirmed in a browser and by a second ZAP run.
