#!/usr/bin/env bash
#
# SMP Fine Art — Security Test Suite Orchestrator
# ================================================
# Runs all 10 test sections (A–J) sequentially against a live instance.
#
# Usage:
#   ./run-all-tests.sh https://your-site.com
#   ./run-all-tests.sh http://localhost:3000
#
# Each section can also be run individually:
#   ./section-a-auth-access.sh https://your-site.com
#
# Exit codes: 0 = all passed, 1 = failures detected
#

set -uo pipefail

BASE_URL="${1:-http://localhost:3000}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SECTION_PASSED=0
SECTION_FAILED=0

echo ""
echo "══════════════════════════════════════════════════════════════"
echo "  SMP Fine Art — Full Security Test Suite"
echo "  Target: $BASE_URL"
echo "  Date:   $(date -u +'%Y-%m-%d %H:%M:%S UTC')"
echo "══════════════════════════════════════════════════════════════"

for section in \
  section-a-auth-access.sh \
  section-b-xss.sh \
  section-c-sql-injection.sh \
  section-d-path-traversal.sh \
  section-e-type-confusion.sh \
  section-f-data-leakage.sh \
  section-g-headers.sh \
  section-h-enumeration.sh \
  section-i-secrets-audit.sh \
  section-j-sanitization.sh
do
  echo ""
  if bash "$SCRIPT_DIR/$section" "$BASE_URL"; then
    SECTION_PASSED=$((SECTION_PASSED + 1))
  else
    SECTION_FAILED=$((SECTION_FAILED + 1))
  fi
done

echo ""
echo "══════════════════════════════════════════════════════════════"
echo "  OVERALL: $SECTION_PASSED sections passed / $SECTION_FAILED sections failed"
echo "══════════════════════════════════════════════════════════════"

if [ "$SECTION_FAILED" -gt 0 ]; then
  exit 1
else
  exit 0
fi
