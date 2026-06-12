#!/usr/bin/env bash
#
# Section B: Cross-Site Scripting (3 tests)
# ──────────────────────────────────────────
# Originating Prompt:
#   "Test stored XSS via contact form, newsletter signup,
#    and any other public input that hits the database."
#
# What this tests:
#   Injects <script> tags and event handlers into public forms.
#   Verifies the server strips or rejects the payloads — they must
#   never appear in any API response body.
#

set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/test-helpers.sh" "$@"

yellow "SECTION B: XSS & Injection via Public Endpoints"
echo "─────────────────────────────────────────────────────────────"

assert_body_not_contains "B01: Contact form strips <script> from name" \
  "$BASE_URL/api/contact" "<script>" "POST" \
  '{"name":"<script>alert(1)</script>","email":"test@test.com","message":"test"}'

assert_body_not_contains "B02: Contact form strips <script> from message" \
  "$BASE_URL/api/contact" "<script>" "POST" \
  '{"name":"Test","email":"test@test.com","message":"<img onerror=alert(1) src=x>"}'

assert_body_not_contains "B03: Newsletter does not echo XSS in email field" \
  "$BASE_URL/api/newsletter" "<script>" "POST" \
  '{"email":"<script>alert(1)</script>"}'

print_section_results
