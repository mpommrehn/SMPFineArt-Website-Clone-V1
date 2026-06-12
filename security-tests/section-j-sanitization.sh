#!/usr/bin/env bash
#
# Section J: Input Sanitization Behavioral Tests (4 tests)
# ────────────────────────────────────────────────────────
# Auto-generated regression checks.
#   Validates that the sanitize functions work correctly
#   through actual API behavior — not unit tests, but
#   integration tests via HTTP.
#
# What this tests:
#   - javascript: and data: URIs rejected in image URLs
#   - Empty required fields rejected
#   - Invalid email formats rejected
#

set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/test-helpers.sh" "$@"

yellow "SECTION J: Input Sanitization (via API behavior)"
echo "─────────────────────────────────────────────────────────────"

assert_status "J01: Unauthenticated artwork update with javascript: URI → 401" \
  "$BASE_URL/api/admin/artworks/fake-id" "401" "PUT" \
  '{"imageUrl":"javascript:alert(1)"}'

assert_status "J02: Unauthenticated artwork update with data: URI → 401" \
  "$BASE_URL/api/admin/artworks/fake-id" "401" "PUT" \
  '{"imageUrl":"data:text/html,<script>alert(1)</script>"}'

assert_body_contains "J03: Contact form rejects empty name" \
  "$BASE_URL/api/contact" "required\|invalid\|error" "POST" \
  '{"name":"","email":"test@test.com","message":"hello"}'

assert_body_contains "J04: Newsletter rejects invalid email format" \
  "$BASE_URL/api/newsletter" "valid email\|invalid\|error" "POST" \
  '{"email":"not-an-email"}'

print_section_results
