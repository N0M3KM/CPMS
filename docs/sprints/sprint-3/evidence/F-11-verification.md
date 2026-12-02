# F-11 progress board verification

Local candidate prepared on 2026-12-02 (Asia/Bangkok), based on Sprint 3 staging `49a63b3` including Lab 7 and F-13. The API and browser suites used separate disposable PostgreSQL 16 databases on Windows with Node 24.14.0, npm 11.9.0, and Chrome for the browser run. Test data and accounts are synthetic.

## Test first

`npm test -- progress-db.test.ts` was run against staging code before adding the progress endpoint. All 12 new cases failed with 404. The successful-read cases expected 200 and the authentication case expected 401.

```text
tests/progress-db.test.ts (12 tests | 12 failed)
Error: expected 200 "OK", got 404 "Not Found"
Error: expected 401 "Unauthorized", got 404 "Not Found"
```

During implementation, the 60-minute grace test's initial session expired at the cutoff. The fixture signs in again at that boundary and still checks both equality and cutoff plus 1 ms. The initial full browser run also exposed hard-coded counts that no longer matched records changed by earlier journeys. The browser assertions now compare all cells with counts independently read from the existing scoped Teams API, and the database assertions still check fixed expected counts.

## Results on the local implementation

| Command | Observed result |
|---|---|
| `npm run typecheck` | Passed |
| `npm run build` | Passed. Existing React Router module directive warnings were emitted. |
| `npm test` | 38 files passed, 398 tests passed, 1 skipped. The skipped secret-value comparison requires a local `.env`, which was absent. The full F-11 API/DB suite and the route matrix passed. |
| `npm run test:e2e` | 12 passed, including both TEST-103 journeys, Lab 7 TEST-101 and both F-12 TEST-97 journeys. |
| `git diff --check` | Passed |

| Cases | Evidence |
|---|---|
| TEST-73–78 | [API and database tests](../../../../server/tests/progress-db.test.ts) check the exact scoped responses, whole-row and aggregate totals, more than 1,000 milestones, current revision and closed precedence, empty scopes and teams, and foreign writes. |
| TEST-102 | The same suite checks 0/15/30/60 at the scheduled time, cutoff and cutoff plus 1 ms against Progress, team detail, milestone detail and Search. Edits and feedback are read back from PostgreSQL through a new app instance. |
| TEST-103 | [Browser tests](../../../../e2e/f11-progress.spec.ts) use real sign in and read scoped rows and totals for both roles, follow a team link and check the 360 px layout. Controlled responses exercise loading, retry, no teams and session expiry. Contrast tests are included in the server run. |
| TEST-104 | The API/DB suite checks anonymous, expired and revoked sessions, unknown and repeated query rejection, exact error/response shapes and no-store. [The route matrix](../../../../server/tests/security.test.ts) lists Progress as protected. |

Peer review, GitHub CI, and verification on the final assessed deployment remain pending.
