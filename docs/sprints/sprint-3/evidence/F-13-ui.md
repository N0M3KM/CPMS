# F-13 screen and verification evidence

Captured on 2026-12-02 (Asia/Bangkok) from the built React app after merging Lab 7 commit `35a5b1b` into F-13 commit `7aa27dd`. The captures use synthetic API responses. GitHub CI runs the separate browser journeys with Express and PostgreSQL on the pushed merge result.

The [selected design reference](F-13-reference.html) records the layout the requester asked to apply to CPMS. Its Progress panel was exploratory. The [F-13 contract](../F-13-ui-refresh.md) records the released screen scope.

| Role | Width | Screen and observed result |
|---|---:|---|
| Student | 360 px | [Student home](f13-student-360.png). Milestones and team details stack and remain readable. |
| Student | 768 px | [Student home](f13-student-768.png). Milestones and team details fit side by side. |
| Student | 1440 px | [Student home](f13-student-1440.png). The date and status are visible beside the milestone link. |
| Supervisor | 360 px | [Supervisor home](f13-supervisor-360.png). Team counts wrap and the next submission cutoff remains visible. |
| Supervisor | 768 px | [Supervisor home](f13-supervisor-768.png). The assigned team card and cutoff fit in the work area. |
| Supervisor | 1440 px | [Supervisor home](f13-supervisor-1440.png). The team card shows named status counts and the grace-aware cutoff. |

## Verification

- `npm exec -w server -- prisma generate`, `npm run typecheck` and `npm run build` passed with the merged Lab 7 schema. The build emitted React Router module directive warnings.
- Chrome against the production client bundle and synthetic API responses exercised both roles, milestone create and edit, the grace selector and cutoff display, submission and revision, feedback and grade, search and retry, keyboard cancel and confirm, sign-out failure and session expiry. Six app views had no page-level horizontal overflow at 360, 768 and 1440 CSS pixels.
- The existing database-backed journeys cover focus transfer in `e2e/f09-manage.spec.ts` and grace and revision availability in `e2e/cr01-grace-period.spec.ts`. See the [PR #74 checks](https://github.com/N0M3KM/CPMS/pull/74/checks) for execution against the merged commit.

These captures cover the requested role and viewport combinations for AC-110. Full acceptance also calls for coverage across the screen inventory, remaining accessibility checks, and applicable independent retests.
