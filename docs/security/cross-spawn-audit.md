# cross-spawn dependency audit fix

Date: 2026-12-02 (Asia/Bangkok). Related: PR #72, NFR-12.

## Failure before the change

The PR's CI run [46891644728](https://github.com/N0M3KM/CPMS/actions/runs/46891644728) tested documentation head `60286268cbeae6180670f928d3063a6f7cfb4cdc`. Typecheck and build passed; `npm audit --audit-level=high` failed, so later test/Docker steps were skipped.

The lockfile resolved `dotenv-cli`'s compatible `cross-spawn` dependency to 7.0.6. [GHSA-ghv9-86vm-4v8m](https://github.com/advisories/GHSA-ghv9-86vm-4v8m) identifies a Windows batch-file command-injection vulnerability, patched in the 7.x line starting at 7.1.0.

Local reproduction on Windows, Node v24.14.0 / npm 11.9.0:

```text
npm audit --package-lock-only --audit-level=high
cross-spawn  7.0.0 - 7.0.6
Severity: critical
1 critical severity vulnerability
Exit code: 1
```

## Patch and audit result

```text
npm update cross-spawn --package-lock-only --ignore-scripts --no-fund
up to date, audited 235 packages in 3s
found 0 vulnerabilities

npm audit --package-lock-only --audit-level=high
found 0 vulnerabilities
Exit code: 0
```

Only the cross-spawn lock entry changes from 7.0.6 to 7.1.2, including its registry URL and integrity hash. The parent's existing `^7.0.6` range permits this release. No audit threshold or test assertion is weakened.

## Local compatibility verification

Executed on the patched working tree based on `6028626`, before the fix commit:

```text
npm ci --no-fund
added 232 packages, and audited 235 packages in 44s
found 0 vulnerabilities

npm run typecheck
PASS (exit 0)

npm run build
PASS (exit 0; existing React Router module-directive warnings)

npm run test:unit -w server
Test Files  18 passed (18)
Tests       237 passed | 1 skipped (238)

npm ls cross-spawn
dotenv-cli@11.1.0 -> cross-spawn@7.1.2
```

The conditional secret-value test is skipped because this isolated checkout has no `.env`; the committed-placeholder/ignore test remains enabled. Database, browser and Docker checks are delegated to the unchanged GitHub CI workflow on the new commit. Final CI results must be read from that run rather than inferred from the local checks.
