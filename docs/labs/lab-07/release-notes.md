# Lab 7 release notes

These notes describe the candidate release from `lab7-staging` to `main` above the Sprint 2 baseline `9178d84`. The staging branch was cut at `4de11b4`. Record the accepted release commit and deployed revision after release verification.

| Pull request | Content | Relationship to CR-01 |
| --- | --- | --- |
| [#66](https://github.com/N0M3KM/CPMS/pull/66) | Sprint 3 contracts and local verification evidence | Intervening documentation |
| [#68](https://github.com/N0M3KM/CPMS/pull/68) | CR-01 contract, specification and STS revisions | Approved maintenance contract |
| [#69](https://github.com/N0M3KM/CPMS/pull/69) | Sprint 2 and 3 security review and changes | Separate release work |
| [#67](https://github.com/N0M3KM/CPMS/pull/67) | F-12 scoped milestone search | AC-99 dependency |
| [#70](https://github.com/N0M3KM/CPMS/pull/70) | CR-01 implementation, migration and tests | Lab 7 maintenance change |

CR-01 adds optional submission grace for the Sprint 1 deadline rule. It keeps the scheduled due time and derives an inclusive closing time for submissions, revisions, status and scoped search. The additive migration defaults existing milestones to zero minutes. [Contract](CR-01-submission-grace-periods.md) · [Implementation evidence](CR-01-implementation-evidence.md)
