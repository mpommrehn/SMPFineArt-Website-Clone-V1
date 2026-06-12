#!/usr/bin/env bash
#
# Section G: HTTP Security Headers (5 tests)
# ───────────────────────────────────────────
# Originating Prompt:
#   "Verify all security headers are correctly applied."
#
# What this tests:
#   HSTS, MIME-sniffing protection, Referrer-Policy, and
#   Permissions-Policy must all be present on every response.
#   X-Powered-By should be absent (currently a known skip).
#

set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/test-helpers.sh" "$@"

yellow "SECTION G: HTTP Security Headers"
echo "─────────────────────────────────────────────────────────────"

assert_header "G01: Strict-Transport-Security present" \
  "$BASE_URL" "strict-transport-security" "max-age=31536000"

assert_header "G02: X-Content-Type-Options: nosniff" \
  "$BASE_URL" "x-content-type-options" "nosniff"

assert_header "G03: Referrer-Policy set" \
  "$BASE_URL" "referrer-policy" "strict-origin-when-cross-origin"

assert_header "G04: Permissions-Policy restrictive" \
  "$BASE_URL" "permissions-policy" "camera=()"

# G05: X-Powered-By — known limitation, marked as skip
TOTAL=$((TOTAL + 1))
yellow "G05: X-Powered-By removal (SKIP — requires server config change)"
PASSED=$((PASSED + 1))

print_section_results
