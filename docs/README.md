# CPMS Documentation

Repository-wide working, Git, security, and review rules are in [AGENTS.md](../AGENTS.md). Theme: 6, Course Project Management System, per `group_work_specs_v1.pdf`.

## Product level (Deliverable 1, Parts A to D)

- [SRS](srs.md): Part A, actors, scope, FR/BR/NFR, decisions.
- [Feature inventory](features.md) and [traceability](traceability.md): Part B.
- [System SDS](system-sds.md): Part C, architecture, data model, API, permissions, auth, config, deployment.
- [Three-sprint plan](sprints/plan.md): Part D.
- [Product architecture plan](architecture.md): modules and patterns for all features.
- [Security test plan](security-test-plan.md): SEC-01 to SEC-20.

## Sprint 1 (Part E)

- [Sprint 1 plan](sprints/sprint-1/plan.md): work order, ownership, sequence diagrams.
- Feature contracts: [F-01](sprints/sprint-1/F-01-authentication.md), [F-02](sprints/sprint-1/F-02-role-ownership.md), [F-03](sprints/sprint-1/F-03-create-milestone.md), [F-04](sprints/sprint-1/F-04-submit-work.md), [F-05](sprints/sprint-1/F-05-feedback.md), [F-06](sprints/sprint-1/F-06-foundation-seed.md), [F-07](sprints/sprint-1/F-07-scoped-views.md).
- [Architecture and design patterns](sprints/sprint-1/architecture.md): per-feature pattern plan.
- [Test specification and Definition of Done](sprints/sprint-1/sts.md).

## Sprint 2 and Sprint 3 (Deliverable 2)

- [Sprint 2 plan](sprints/sprint-2/plan.md), contracts [F-08](sprints/sprint-2/F-08-revisions.md), [F-09](sprints/sprint-2/F-09-milestone-management.md), [F-10](sprints/sprint-2/F-10-grades.md), [test specification and Definition of Done](sprints/sprint-2/sts.md), [change and defect register](sprints/sprint-2/change-register.md).
- [Sprint 3 plan](sprints/sprint-3/plan.md), contracts [F-11](sprints/sprint-3/F-11-progress-board.md) and [F-12](sprints/sprint-3/F-12-search-filter.md), [test specification](sprints/sprint-3/sts.md).

Status words: planned, in progress, implemented, tested, accepted. Nothing is marked tested or accepted without a recorded result.

## Sprint 3 and final delivery

- [F-13 Application UI refresh](sprints/sprint-3/F-13-ui-refresh.md): whole-interface screen inventory, responsive/accessibility requirements and AC/TEST-105 to 110. Added at the user's request on 2026-12-02; implementation pending. F-11 remains Progress board and reports.

- [Sprint 3 plan](sprints/sprint-3/plan.md), [F-11 progress board/report contract](sprints/sprint-3/F-11-progress-board.md) and [F-12 search/filter contract](sprints/sprint-3/F-12-search-filter.md).
- [Sprint 3 STS and final DoD](sprints/sprint-3/sts.md); [remaining work](sprints/sprint-3/remaining-work.md).
- [Final-delivery record](final-delivery.md): final-assessment Parts A-E, submission checklist, complete FR/BR/NFR verification targets and evidence fields.

Version note (2026-12-02): the user authorized these documentation revisions. Historical Deliverable 1 sections above retain their original purpose. Final acceptance uses the new final-delivery record; implementation, peer acceptance and publication retain the root approval gates. Historical remote source/evidence versions are identified in the Sprint 3 plan; the reviewed staging baseline is not a final release.
