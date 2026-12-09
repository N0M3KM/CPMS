# Sprint 3 Plan — Progress Visibility and Product Hardening

**Version:** 1.5 (PR #72 review revision, 2026-12-02)
**Product:** CPMS, Theme 6  
**Team:** Drarun Yookphan (67070501016), Jinnakan Chaviengpob (67070501010)  
**Related:** [Three-sprint plan](../plan.md) · [Feature inventory](../../features.md) · [SRS](../../srs.md) · [System SDS](../../system-sds.md) · [Traceability](../../traceability.md)

## Version history

| Version | Date | Change |
|---|---|---|
| 1.5 | 2026-12-02 | F-13 optional/stretch outside final gate until design/schedule approval; clarify provenance and review records. |
| 1.4 | 2026-12-02 | Proposal covers missing F-13 UI refresh. Add its contract, requirement and verification scope; retain F-11 for Progress board and reports. |
| 1.3 | 2026-12-02 | Proposal covers final-delivery documentation. Require F-11 implementation, CR-01 integration, final verification and Parts A-E evidence. Preserve separate implementation/release gates. |
| 1.2 | 2026-11-26 | Authorize the local F-12 increment and verification. Add AC-96 for the scan cap and AC-97 for the browser journey. F-11 stays contract-only. |
| 1.1 | 2026-11-25 | Proposed F-11 and F-12 contracts and STS. Targeted F-12 for Deliverable 2 and planned remaining work through 13 December. |
| 1.0 | 2026-11-06 | Initial plan aligned with the team's Theme 6 baseline. |

## Goal and scope

Complete F-11 and F-12, integrate the accepted Sprint 1/2 and Lab 7 behavior, verify and release the whole product. This request authorizes documentation updates. Implementation still follows the approval gates in AGENTS.md. Contracts: [F-11](F-11-progress-board.md), [F-12](F-12-search-filter.md), [F-13](F-13-ui-refresh.md); acceptance: [STS](sts.md); final submission: [final delivery](../../final-delivery.md).

F-11 is based on Sprint 3 staging `49a63b3`, which integrated F-13 and released CR-01 through PR #74. F-12 uses the released cutoff rules at this baseline. See the [F-11 verification record](evidence/F-11-verification.md) for the local candidate results.

| Feature | Requirement | Planned outcome | Dependencies |
|---|---|---|---|
| F-11 Progress board and reports | FR-11 | Team and milestone status views and useful summaries within authorized scope. | F-07 scoped views and progress; Sprint 2 milestone and revision semantics. |
| F-12 Search and filter | FR-12, BR-06, BR-11 | Search permitted milestone titles; filter by status and team; paginate the documented bounded window. | F-07 scope; F-08/09; released CR-01 cutoff. |
| F-13 Application UI refresh (optional/stretch) | FR-13 (proposed addition), NFR-04 | Consistent responsive UI across all Student/Supervisor screens, accessible interactions and complete workflow states. | Existing F-01 to F-12 behavior and released CR-01; F-11 for final integration. |
| Integration and hardening | Applicable FR, BR and NFR | Resolve defects, improve failure handling and usability, run regression and demonstrate release readiness. | Integrated Sprint 1 and 2 increments; UAT and maintenance results. |

## Feature ownership and approval records

| Feature | Owner | Peer reviewer | Branch / PR base | Approval record |
|---|---|---|---|---|
| F-11 Progress board and reports | Drarun / N0M3KM | Jinnakan | feature/11-progress-board -> sprint-3-staging | decisions.md; exact contract commit and review URL pending |
| F-12 Search and filter | Drarun / N0M3KM | Jinnakan | feature/12-search -> sprint-3-staging | decisions.md; D-21/D-22 pending explicit records |
| F-13 UI refresh (optional/stretch) | Drarun (proposed) | Jinnakan (proposed) | feature/13-ui-refresh -> sprint-3-staging, only if authorized | Design and schedule NOT APPROVED; outside final DoD/ledger |

Record D-21/D-22 decisions and review URLs in the [decision register](decisions.md), then update the SRS status cells and affected contracts. Do not infer approval from historical merges.

### F-14 post-release follow-up

[F-14 Supervisor team management](F-14-team-management.md) was approved for implementation on 2026-12-09. The feature uses `feature/14-team-management` with PR base `sprint-3-staging`. Owner: Drarun. Reviewer: Jinnakan. [Issue #78](https://github.com/N0M3KM/CPMS/issues/78).

## Work packages and integration

1. Review the Sprint 2 release, open defects, UAT findings, deployment and migration status. Agree report scope and search fields, filters, ordering and pagination.
2. Review these contracts and STS, settle pending report/search interpretations and record approvals. Update existing F-11 Issue #55 and F-12 Issue #56 when publication is authorized. Keep owner, reviewer, AC/test IDs and dependencies explicit.
3. Plan F-11 using team-scoped progress data; establish its audience, reporting calculations and treatment of revisions and closed or overdue milestones.
4. Plan F-12 using the same authorization boundary; apply team scope before search, filters, counts and pagination. F-11 and F-12 can proceed in parallel once shared decisions are settled.
5. Integrate all sprint work, address accepted defects, verify usability and failure paths, and maintain a remaining-work and known-debt list. Both developers participate in requirements, design, testing, implementation and peer review; assign owners and reviewers with the Issues.
### F-15 post-release follow-up

[F-15 Team project name and description](F-15-team-project-details.md) was approved for implementation on 2026-12-09. The feature uses `feature/15-team-project-details` with PR base `sprint-3-staging`. Owner: Drarun. Reviewer: Jinnakan. [Issue #77](https://github.com/N0M3KM/CPMS/issues/77).

## Verification and completion

Plan unit and API/database checks for status calculations, report accuracy, search/filter combinations, empty results, pagination and cross-team leakage including counts. Include Student and Supervisor browser journeys, accessibility checks, Sprint 1 and 2 regression, and applicable NFR-01 to NFR-12 security and performance checks. Record actual commands, results, tested commits, CI runs and defect status; detailed AC and test IDs are in the revised contracts and STS.

The [final STS additions](sts.md#final-delivery-acceptance-2026-12-02) define those AC/test mappings. F-11 remains required despite its Deliverable 2 deferral. F-13 now adds AC/TEST-105 to 110 for the complete UI refresh; review its screen inventory and visual references before implementation. F-11 and F-13 remain distinct feature contracts.

For Deliverable 2, record Sprint 3 contracts and actual working progress, a bounded remaining-work list and the deployed integrated release candidate. Final completion requires all planned features integrated and peer reviewed on `sprint-3-staging`, relevant passing checks, UAT re-tests and known limitations, an accepted release from `main`, deployment evidence, and final report/demo evidence. Follow [AGENTS.md](../../../AGENTS.md).

## Decisions, risks and cross-cutting work

- Agree report audiences, aggregate scope and status calculations, including revisions, closure and deadline changes.
- Agree searchable fields, filter behavior, ordering and limits; prevent unauthorized data and aggregate counts from being exposed.
- Maintain Lab 5 Docker, CI/CD and GCP delivery as X-01; initial delivery is separate from Sprint 3. Record Lab 6 cross-team UAT and re-tests and Lab 7 approved change/regression evidence separately from feature progress.
- Track critical defects, failures, configuration gaps and deployment status. Confirm ambiguous policy with the instructor/TA where necessary.

## Owners and review checkpoints

| Work | Owner | Reviewer | Proposed target | Current status |
|---|---|---|---|---|
| Reconcile released main/CR-01 with Sprint 3 | Drarun | Jinnakan | 2026-12-03 | Open |
| F-11 API, board and tests | Drarun | Jinnakan | 2026-12-05 | Implemented and verified locally; peer review and CI pending |
| F-12 regression, access, accessibility and timing | Jinnakan | Drarun | 2026-12-06 | Historical pass; final results pending |
| F-13 visual references, UI refresh and cross-feature regression | Drarun (proposed) | Jinnakan (proposed) | Replan against Dec 13 deadline before implementation | Contract only; design and implementation approval pending |
| Defect fixes and independent UAT/re-tests | Both; external tester identified in records | Teammate plus independent tester | 2026-12-09 | Pending |
| Final regression, release and deployment proof | Both | Peer reviewer | 2026-12-10 | Pending |
| Self-contained PDF and joint demonstration video | Both | Both cross-check content | 2026-12-12 | Pending |

These dates are proposed planning targets, not completion evidence. Final submission is due 13 December 2026 at 23:59 (Asia/Bangkok). Keep the [remaining-work register](remaining-work.md) current. Use the root branch/board rules by reference rather than duplicating them here.

## Historical F-12 integration update

PR #67 merged F-12 into Sprint 3 staging at `4de11b4`. The local F-11 candidate passed F-12 API and browser regression after the Lab 7 integration. Final integrated acceptance remains pending.

## F-13 proposal status and provenance

F-13 provenance: UI improvement proposal discussed in the Codex chat on 2026-12-02. The clarification was "No one requests. I want to improve the UI." No named stakeholder request or public design/schedule approval is claimed. F-13 is optional stretch work, outside the required final DoD and verification ledger until design and schedule are approved. The reviewable public record is PR #72; future acceptance must name the approver, date, visual references and schedule decision.
