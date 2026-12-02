# F-13 Application UI refresh

**Version:** 1.2 (PR #74 review revision, 2026-12-02)
**Owner:** Drarun 1016. **Reviewer:** Jinnakan 1010 (proposed assignments).
**Requirements:** FR-13 (new UI requirement), NFR-04, FR-01 to FR-12 regression, NFR-01/03/11.
**Depends on:** existing app workflows and released CR-01.
**Branch:** feature/13-ui-change, targeting sprint-3-staging.
**Status:** optional stretch feature implemented in draft PR #74. Design direction authorized on 2026-12-02. Schedule and peer acceptance are pending. F-13 remains outside the required final DoD and ledger.

## Goal and boundaries

Refresh the entire Student and Supervisor interface with a consistent visual system, responsive layout and clear navigation. F-11 remains Progress board and reports; F-12 remains Search and filter. F-13 owns presentation and interaction improvements across those features. API contracts, backend permission boundaries, stored data and domain policies continue to be owned by their existing features. A change to those policies requires a separate visible contract revision.

## Screen inventory

| Screen or interaction | Required UI coverage |
|---|---|
| Login and session lifecycle | Sign-in form, pending/invalid/unavailable states, session check/retry, expiry, sign-out and sign-out failure |
| Student home | Own team, members, supervisor, milestone summaries and next actions |
| Supervisor home | Assigned teams and scoped status summaries |
| Team detail | Team information, milestone list, status labels and supervisor create action |
| Create milestone | Labels, validation, future dueAt and CR-01 grace options 0/15/30/60 |
| Milestone detail | Description, scheduled dueAt, submission cutoff when grace applies, closed/status information and permitted actions |
| Submit/revise | Title, description, safe link, revision limit/conflicts, pending/validation/success and current/history selection |
| Feedback/grades | Current revision target, historical values, immutable feedback/grade, valid role actions and clear conflicts |
| Edit/close milestone | Editable fields, deadline/grace policy, closed state and clear confirmation before irreversible close |
| Progress | Not applicable to F-13. The project decision excludes the standalone F-11 screen from this implementation. |
| Search | F-12 query/status filters, results/paging, empty/retry/session states and visible 1,000-row limit |
| Shared states | Not found/unavailable, forbidden actions, transient failures, keyboard focus and validation messages |

## Design and interaction decisions

The selected layout retains the existing CPMS colors and system typography, with shared controls, role home cards, milestone panels and responsive navigation. Approval and outstanding schedule decisions are in the [decision register](decisions.md). The [captioned screen evidence](evidence/F-13-ui.md) links the selected design reference and shows the implementation at each required viewport.

Use the existing React/TypeScript/Router stack and CSS variables or modules. Reuse form, button, card, table/list, badge and notification styles. Preserve meaningful route links and browser back/forward behavior. Display statuses with text as well as color. Date labels distinguish scheduled dueAt from submissionClosesAt; server rules remain authoritative.

Do not introduce placeholder counts, invented reports, dead controls, new roles, registration or password recovery. Every visible action connects to its existing workflow. Students see their permitted actions and supervisors theirs; direct backend denial remains required even if the UI hides an action.

## Acceptance criteria

- **AC-105:** Every applicable screen and interaction in the inventory is recorded in a before/after checklist and uses the reviewed shared visual system. Both roles can navigate Home and Search, open permitted team and milestone detail, and return without broken routes or dead controls.
- **AC-106:** At viewport widths 360, 768 and 1440 CSS pixels, required controls/content remain usable without page-level horizontal scrolling or overlap. Tables may use a labelled internal horizontal scroll region. At 200% browser zoom, forms, navigation and error messages remain readable and operable.
- **AC-107:** All workflows are keyboard operable with visible focus, labelled inputs, meaningful headings and accessible status/error announcements. Validation identifies the affected field and retains entered values after recoverable failure. Body/button text contrast is at least 4.5:1. Status and error meaning is available without color alone.
- **AC-108:** Data views and forms cover loading/pending, empty, success and recoverable failure/retry states. Pending submission prevents duplicate requests. An API 401 leads to sign-in; a sign-out failure displays recovery feedback. Expected 400/403/404/409/429 responses show safe actionable messages without stack/SQL/private information.
- **AC-109:** Existing domain and access journeys remain correct for create, submit, reload, revision history, feedback, grading, edit, close, and Search. Grace cutoffs, revision and grade rules, scoped team counts, and the F-12 search limit remain accurate. Backend role and ownership checks protect foreign records.
- **AC-110:** Final-version evidence covers both roles, all screen-inventory rows and the viewport/accessibility checks, with captioned screenshots, commands/results and commit. An independent tester re-tests affected journeys after the refresh. Full required regression passes or failures/skips are explicitly disclosed before acceptance.

Each AC maps to TEST-105 to TEST-110 in [STS](sts.md). These IDs follow the existing AC/TEST-104 without renumbering baseline criteria. All results are INCOMPLETE until observed.

## API, data and release

No new endpoint, environment setting, database entity or migration is specified. F-11/F-12 and existing write contracts remain the sources of behavior. Component refactoring must stay within the existing client architecture and avoid speculative abstractions.

Review F-13 independently on its feature branch against sprint-3-staging. Follow [AGENTS.md](../../../AGENTS.md) for Issues, approval, tests and integration; this contract does not authorize publication of Issues or a PR. Keep FR-13 outside the required [final-delivery matrix](../../final-delivery.md) until design and schedule approval; then record a visible scope revision and actual results. F-13 is added scope requested by the user, not a claim that the course rubric specifically requires a redesign.

## Version history

| Version | Date | Change |
|---|---|---|
| 1.2 | 2026-12-02 | Record the selected design, exclude the standalone Progress screen from F-13, and preserve released CR-01 behavior in the refresh. |
| 1.1 | 2026-12-02 | F-13 optional/stretch outside final gate until design/schedule approval; clarify provenance and review records. |
| 1.0 | 2026-12-02 | Proposal covers missing F-13; define whole-application UI refresh, screen coverage and AC/TEST-105 to 110. Reserve F-11 for Progress board and reports. |

## F-13 proposal status and provenance

F-13 provenance: UI improvement proposal discussed in the Codex chat on 2026-12-02. The clarification was "No one requests. I want to improve the UI." No named stakeholder request or public design/schedule approval is claimed. F-13 is optional stretch work, outside the required final DoD and verification ledger until design and schedule are approved. The reviewable public record is PR #72; future acceptance must name the approver, date, visual references and schedule decision.
