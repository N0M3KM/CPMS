# CR-01 implementation evidence

## Version and review sequence

| Event | Version | Evidence |
| --- | --- | --- |
| Sprint 1 reference | `49fdd15` (`sprint-1-release`) | First submissions originally closed at `dueAt`, inclusive. |
| Deployed pre-change release | `9178d84` (`sprint-2-release`) | Live `/api/version` reported this SHA on 28 November 2026. |
| Pre-change source | `416f248` | The approved contract merged in PR #68. `git diff --name-status 9178d84 416f248 -- server client e2e` returned no paths. |
| RED fixture and test | `337ddb0` | Added the test and fixture schema, with the original deadline logic still in place. |
| Implementation | `a318dfb` | Added the cutoff behavior after the failing run. |
| GREEN and integration | `80f6936` | PR #70 head with the requested `lab7-staging` base integrated. |

## L7-B01 and L7-B02 TEST-24 before and after

TEST-24 is the designated RED case. It seeds a milestone with 30 minutes of grace, sets the fixed clock to `dueAt + 1 ms`, and posts valid work as an eligible Student. The unchanged assertion expects HTTP 201 and verifies the persisted student and submission timestamp. TEST-36 and TEST-99 are follow-up regression coverage.

From `server/`, with `TEST_DATABASE_URL` set to an isolated PostgreSQL test database, run:

```powershell
node ../node_modules/vitest/vitest.mjs run tests/submission-grace-db.test.ts -t 'one.millisecond.after.dueAt'
```

RED at `337ddb0`, 28 November 2026 at 22:46 Thailand time:

```text
FAIL tests/submission-grace-db.test.ts > TEST-24 accepts an authorized first submission one millisecond after dueAt during grace
AssertionError: expected [ 409, 'DEADLINE_PASSED' ] to deeply equal [ 201, undefined ]
Test Files  1 failed (1)
Tests  1 failed | 8 skipped (9)
```

GREEN reproduced at `80f6936`, 28 November 2026 at 23:41 Thailand time:

```text
Test Files  1 passed (1)
Tests  1 passed | 9 skipped (10)
```

The focused runs filter out the other cases. CI run `46163620139` for PR head `80f6936` reported 383 server tests passed and one skipped, and 10 browser tests passed, including TEST-101. [CI job and output](https://github.com/N0M3KM/CPMS/actions/runs/46163620139/job/141036195985)

## L7-B06 TEST-100 legacy migration

On 28 November 2026, a separate PostgreSQL test database was brought to the previous schema with `20261106142228_init` and `20261126090000_sprint2_foundation`. Synthetic milestone, submission, feedback and grade records were inserted before applying the grace migration. Each migration ran via `node node_modules/prisma/build/index.js db execute --file <migration.sql> --url <test database URL>`. Afterward, an SQL join over the four tables asserted the existing due time and linked values plus the new zero default.

```text
Applied 20261106142228_init
Applied 20261126090000_sprint2_foundation
Inserted the legacy milestone, submission, feedback, and grade before the grace migration.
Applied 20261128160000_milestone_grace
TEST-100 PASS {"milestone":"Legacy milestone","dueAt":"2026-11-28T07:00:00.000Z","gracePeriodMinutes":0,"submission":"Legacy submission","feedback":"Legacy review comment","grade":87}
```

The suite also checks that seeded rows default to zero and that the database rejects unsupported grace values. [Release candidate scope](release-notes.md)
