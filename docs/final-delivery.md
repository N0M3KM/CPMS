# CPMS final delivery and verification record

**Version:** 1.2, 2026-12-09, documentation draft for review with F-15 verification targets.
**Team:** Drarun Yookphan (67070501016); Jinnakan Chaviengpob (67070501010).
**Repository:** https://github.com/N0M3KM/CPMS
**Course deadline:** 13 December 2026, 23:59, Asia/Bangkok.

Source: CPE 334 Final Project Delivery, supplied as `project_final_delivery_v1 (4).pdf`. These are final-assessment Parts A-E; Deliverable 1 Parts A-F and Deliverable 2 completion rules do not replace them. Documentation alone cannot establish product completion.

## Assessed version and current readiness

| Field | Value |
|---|---|
| Submitted immutable tag and full commit | PENDING |
| Accepted main release PR and peer reviewer | PENDING |
| Deployed application URL and /api/version response | PENDING final-version verification |
| GCP revision, image digest and pipeline run | PENDING |
| Final build/test/CI evidence and environment | PENDING |
| Independent UAT tester and retest version | PENDING |
| Final PDF and joint YouTube video | PENDING |

Sprint 3 staging `49a63b3` includes released Lab 7 behavior and F-13 through PR #74. F-11 is implemented and locally verified on its feature branch. Peer review, CI and acceptance on the final assessed release remain pending. See [F-11 verification](sprints/sprint-3/evidence/F-11-verification.md).

## Required final PDF

The PDF must stand alone: embed complete documents, diagrams, readable evidence and selected test excerpts. Repository links do not replace assessed content. At the front include both names/IDs, theme, repository URL, immutable tag/commit, deployed URL/version and a navigation table with actual PDF page ranges and requirement/feature IDs. Fill page ranges only after rendering the complete PDF.

| Part | Points | Content required directly in the PDF | Current status |
|---|---|---|---|
| A | 35 | Completion table for every feature/requirement; major three-sprint journeys; calculations/transitions; persistence retrieval; useful validation/recovery; rule rejection; backend role/ownership evidence | INCOMPLETE |
| B | 15 | Requirements/contracts before implementation; Issues/branches/tests/reviews/staging/releases; two selected reviewed Issue/PR chains from different sprints with IDs/dates/authors/reviewers; red/green versions; both contributions and AI-use declaration | INCOMPLETE |
| C | 20 | Full final SRS, feature inventory, System SDS, every contract/AC/STS and final requirement-to-verification matrix; approved changes and measurable NFR results | INCOMPLETE |
| D | 20 | Final build/test/CI counts and commands; domain and access test excerpts; independent UAT/retests; defect/debt register; DoD review; release/deployment/durable-data evidence; reproducible setup | INCOMPLETE |
| E | 10 | Video title, viewable YouTube link, assessed release and short timestamp index; both students presenting together; actual running product, major workflows, rule and rejected case | INCOMPLETE |

Appendices belong inside the same PDF; no fixed page limit. Include contributions, AI declaration and limitations once and refer internally to those pages. Screenshots need feature/AC IDs, role, preconditions, steps, expected/actual result and tested version. A screenshot alone proves neither database persistence nor API authorization.

The supplied rubric conflicts on video length: page 2 says at most 10 minutes; section 3.5 on page 4 says maximum 4 minutes. Plan a video no longer than 4 minutes, which satisfies both limits; record any instructor clarification. Both students must present together rather than separately in a video conference. Submit one PDF through LEB2 and the video as a viewable YouTube link. Keep repository/deployment available through grading and preserve the submitted immutable version.

## Final requirement-to-verification ledger

This ledger provides coverage targets. Every row is currently INCOMPLETE for final assessment. For each target expand to individual AC/test results in the final matrix; add actual file and full test name, command/run link, result/counts, evidence page, environment and assessed full commit. Historical PASS results must carry their own version and cannot be copied into the final-result column.

| Requirement | Feature / sprint | AC or verification target | Final result |
|---|---|---|---|
| FR-01 | F-01 / 1 | AC-01 to 04; login/logout/me, session expiry | INCOMPLETE |
| FR-02 | F-02 / all | AC-08 to 11; final route matrix including progress/search and all later writes | INCOMPLETE |
| FR-03 | F-03 / 1 + CR-01 | AC-17 to 20, 98; create and persist grace | INCOMPLETE |
| FR-04 | F-04 / 1 + CR-01 | AC-21, 22, 26, 101; persisted submission and cutoff | INCOMPLETE |
| FR-05 | F-05 / 1 | AC-27, 28, 31, 32; feedback and visibility | INCOMPLETE |
| FR-06 | F-06 / 1 | AC-33, 34; migration and idempotent seed | INCOMPLETE |
| FR-07 | F-07 / 1 + CR-01 | AC-35 to 38, 41; scoped current views and cutoff status | INCOMPLETE |
| FR-08 | F-08 / 2 | AC-44 to 54; revision history/current revision and cutoff | INCOMPLETE |
| FR-09 | F-09 / 2 + CR-01 | AC-56 to 63, 88, 89, 100; edit/close/deadline/grace policy | INCOMPLETE |
| FR-10 | F-10 / 2 | AC-65 to 72, 87; feedback-first grades, immutability and scope | INCOMPLETE |
| FR-11 | F-11 / 3 | AC-73 to 78, 102 to 104; full board/totals and browser flow | INCOMPLETE |
| FR-12 | F-12 / 3 | AC-79 to 86, 96, 97, 99; bounded search/filter and cutoff | INCOMPLETE |
| FR-15 | F-15 / 3 | AC-116 / TEST-116. Student creates and updates project details, and the pair survives reload and re-login. API/database, `server/tests/team-project-db.test.ts`. | INCOMPLETE |
| FR-15 | F-15 / 3 | AC-117 / TEST-117. Assigned Supervisor edits the project and members read the change with existing team and milestone data intact. API/database, `server/tests/team-project-db.test.ts`. | INCOMPLETE |
| FR-15 | F-15 / 3 | AC-118 / TEST-118. Invalid or unexpected fields are rejected without changing saved project details. API/database, `server/tests/team-project-db.test.ts`. | INCOMPLETE |
| FR-15 | F-15 / 3 | AC-119 / TEST-119. Unauthorized, foreign-team and removed-member requests are denied without exposing or changing project details. API/database, `server/tests/team-project-db.test.ts`. | INCOMPLETE |
| FR-15 | F-15 / 3 | AC-120 / TEST-120. Student saves project details, Supervisor updates them, and Student reloads to see the change. Playwright, `e2e/f15-team-project-details.spec.ts`. | INCOMPLETE |
| BR-01 | F-04, F-08 | AC-23, 44 to 50; duplicate first submission, unique versions, concurrency | INCOMPLETE |
| BR-02 | F-04, F-08 + CR-01 | AC-24, 46, 101; all allowed grace values and exact cutoff boundaries | INCOMPLETE |
| BR-03 | F-03, F-09 + CR-01 | AC-17 to 19, 98, 100; valid future dueAt and grace policy | INCOMPLETE |
| BR-04 | F-04, F-08 | AC-21, 22, 25, 26, 51; validated fields, safe links, session student | INCOMPLETE |
| BR-05 | F-05, F-08, F-10 | AC-27 to 30, 54, 65 to 72, 87; immutable/current-revision feedback and grade rules | INCOMPLETE |
| BR-06 | F-02, F-07 to F-12 | Scope before read/count/page; foreign IDs and aggregate isolation, AC-74, 78, 81, 83 | INCOMPLETE |
| BR-07 | F-02 and all writes | AC-09, 20, 26, 31; later role denials and no mutation | INCOMPLETE |
| BR-08 | F-08 | AC-44 to 54; max five versions, preserved history, locked concurrent revisions | INCOMPLETE |
| BR-09 | F-09 | AC-56 to 63, 88, 89; closed blocks writes, review remains permitted | INCOMPLETE |
| BR-10 | F-10 | AC-65 to 72, 87; grade range, feedback prerequisite, one current grade | INCOMPLETE |
| BR-11 | F-12 | AC-79 to 86, 96, 99; scope, counts and stated window | INCOMPLETE |
| BR-13 | F-15 | AC-116 to AC-120. Scoped access to the shared fields, validation, persistence and revocation after roster removal. | INCOMPLETE |
| NFR-01 | Protected routes | API: no-session/expired/revoked 401; no private data | INCOMPLETE |
| NFR-02 | Auth/DB | bcrypt hashes only; no persisted plaintext passwords | INCOMPLETE |
| NFR-03 | All error paths | Validation/conflict/unexpected errors expose no SQL/stack | INCOMPLETE |
| NFR-04 | Final UI | Body/button contrast >=4.5:1; record colors/calculation, including Progress/Search | INCOMPLETE |
| NFR-05 | Typical APIs | Under 500 ms on local seeded data; environment, samples, warmups, median/p95/max and version | INCOMPLETE |
| NFR-06 | F-06, X-01 | Clean setup, env-only config, no secrets; build/run/Docker/migration/seed | INCOMPLETE |
| NFR-07 | Input/security | Hostile input inert; no SQL/command/path/SSRF effects | INCOMPLETE |
| NFR-08 | State-changing routes | Foreign Origin and non-JSON rejected, including later writes | INCOMPLETE |
| NFR-09 | Auth | Enumeration/unknown field/redirect protections, fresh and tamper-proof sessions | INCOMPLETE |
| NFR-10 | Rate limits | Configured login/request limits produce 429; report deployment limitations | INCOMPLETE |
| NFR-11 | Schemas/DTOs | Strict input and whitelist output on new and existing routes | INCOMPLETE |
| NFR-12 | Security/runtime | Headers/CORS/body cap and no unresolved high/critical dependency vulnerabilities | INCOMPLETE |

Cross-feature TEST-91 to 95 and final TEST-102 are additional regression targets. Confirm every AC and original theme requirement against the final contracts and Group Work Specifications; the original theme document was not supplied for the 2 December audit. Do not remove requirements to make coverage appear complete.

## Execution, acceptance and deployment records

Record actual commands such as `npm run typecheck`, `npm run build`, `npm test`, `npm run test:e2e` and `npm audit --audit-level=high`, plus Docker/CI and deployment checks. Commands here are targets, not observed passes. Inspect database-reset behavior and apply AGENTS.md approval rules before execution. Preserve failed/skipped output and reasons. Keep meaningful required assertions enabled.

For independent UAT, record external tester/team, original Lab 6 case ID, preconditions/role, steps, expected/actual result, PASS/FAIL, timestamp, URL and full commit. Re-test affected journeys after fixes/CR-01/F-11; developer self-checks do not replace independent acceptance. Resolve accepted critical defects and disclose remaining blockers.

For each defect/debt item record severity, affected behavior/IDs, source, owner, impact, next action, fix commit and retest tester/result/version. Missing required features remain incomplete functionality. Use the [remaining-work register](sprints/sprint-3/remaining-work.md) and reconcile the existing remote change register rather than silently closing its pending findings.

For deployment, record the reviewed release PR to main, immutable tag/full commit, successful pipeline, GCP revision/image digest and matching public `/api/version`. Run smoke and authenticated business/access checks, then retrieve a synthetic record created before the expected restart/redeployment afterward. Record identifiers and before/after versions without secrets. A successful pipeline alone does not prove all business flows or durable data.

Handoff includes current prerequisites, environment names with synthetic placeholders, Docker/build/run/test commands, migration/seed procedure, deployment and supported rollback/roll-forward constraints. Safe accounts use local environment/seed or private course handoff. No real credentials in Git, PDF, logs or video.

## Review and approval record

| Decision | Status / evidence required |
|---|---|
| 2026-12-02 documentation update | Requested by user; revised files await review |
| Revised F-11 contract and implementation | Pending explicit implementation approval and teammate review |
| F-13 UI refresh added 2026-12-02 | Proposal covers the missing feature; contract added, visual references/design/implementation/acceptance pending; keep it outside the required final DoD and verification ledger until design and schedule are approved |
| Bounded F-12 search and summary-only F-11 report | Confirm instructor/TA interpretation where required; record reviewer/date/reference |
| Final verification and independent acceptance | Pending actual execution records |
| Publication, release and deployment | Follow explicit authorization gates in AGENTS.md; no publication performed by this revision |
