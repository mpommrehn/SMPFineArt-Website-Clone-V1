#!/usr/bin/env bash
#
# Section E: Type Confusion & Oversized Payloads (3 tests)
# ─────────────────────────────────────────────────────────
# Originating Prompt:
#   "Send type-confused payloads and oversized requests
#    to stress-test input validation boundaries."
#
# What this tests:
#   Arrays, objects, and 10KB strings where plain strings are expected.
#   sanitizeInput() must coerce to string, truncate, and strip HTML.
#   The server must never return 500 — graceful handling required.
#

set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/test-helpers.sh" "$@"

yellow "SECTION E: Type Confusion & Oversized Payloads"
echo "─────────────────────────────────────────────────────────────"

assert_body_not_contains "E01: Contact form rejects array in name field" \
  "$BASE_URL/api/contact" "500" "POST" \
  '{"name":["a","b"],"email":"test@test.com","message":"test"}'

assert_body_not_contains "E02: Contact form rejects object in message field" \
  "$BASE_URL/api/contact" "500" "POST" \
  '{"name":"Test","email":"test@test.com","message":{"\$gt":""}}'

assert_body_not_contains "E03: Contact form handles 10KB name gracefully" \
  "$BASE_URL/api/contact" "500" "POST" \
  "{\"name\":\"$(python3 -c "print('A'*10000)")\",\"email\":\"test@test.com\",\"message\":\"test\"}"

print_section_results
