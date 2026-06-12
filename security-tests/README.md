# Security Test Suite

50 automated tests across 10 categories, validating every security hardening measure applied to the SMP Fine Art gallery.

## Quick Start

```bash
# Run all tests against the live site:
./run-all-tests.sh https://your-site.com

# Run a single section:
./section-a-auth-access.sh https://your-site.com
```

Requires: `bash`, `curl`, `grep` (standard on macOS/Linux).

## Test Sections

| File | Tests | Category | Origin |
|------|-------|----------|--------|
| `section-a-auth-access.sh` | 15 | Unauthenticated access to all admin endpoints | Pen-test sprint |
| `section-b-xss.sh` | 3 | Cross-site scripting injection | Pen-test sprint |
| `section-c-sql-injection.sh` | 2 | SQL injection via URL parameters | Pen-test sprint |
| `section-d-path-traversal.sh` | 3 | Path traversal & null byte injection | Pen-test sprint |
| `section-e-type-confusion.sh` | 3 | Type confusion & oversized payloads | Pen-test sprint |
| `section-f-data-leakage.sh` | 6 | Internal field leakage in public APIs | Pen-test sprint |
| `section-g-headers.sh` | 5 | HTTP security headers validation | Pen-test sprint |
| `section-h-enumeration.sh` | 2 | User enumeration prevention | Pen-test sprint |
| `section-i-secrets-audit.sh` | 7 | Static analysis of secrets hygiene | Secrets audit sprint |
| `section-j-sanitization.sh` | 4 | Input sanitization behavioral checks | Auto-generated regression |

## Shared Helpers

`test-helpers.sh` provides the assertion functions used by all sections:
- `assert_status` — checks HTTP status codes
- `assert_body_contains` / `assert_body_not_contains` — pattern matching in response bodies
- `assert_header` / `assert_no_header` — security header validation

Each test prints a colour-coded ✅ PASS or ❌ FAIL with details.

## How to Read Each File

Every section file includes:
1. **Header comment** — the originating prompt or rationale
2. **"What this tests"** — plain-English explanation of the threat model
3. **Test assertions** — the actual curl-based checks
4. **Results summary** — pass/fail count for that section

This makes each file self-documenting for code review or audit.
