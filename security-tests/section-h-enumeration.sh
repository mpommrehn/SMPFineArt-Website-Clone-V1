#!/usr/bin/env bash
#
# Section H: User Enumeration Prevention (2 tests)
# ─────────────────────────────────────────────────
# Originating Prompt:
#   "Test whether the login endpoint leaks information
#    about which email addresses exist in the database."
#
# What this tests:
#   Login with a non-existent email must give a GENERIC error
#   (not "user not found"). Newsletter signup with an existing
#   email must not reveal it's already subscribed.
#

set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/test-helpers.sh" "$@"

yellow "SECTION H: User Enumeration Prevention"
echo "─────────────────────────────────────────────────────────────"

assert_body_not_contains "H01: Login with non-existent email gives generic error" \
  "$BASE_URL/api/auth/callback/credentials" "does not exist" "POST" \
  'email=nonexistent@example.com&password=wrongpassword'

assert_body_not_contains "H02: Newsletter signup does not reveal existing emails" \
  "$BASE_URL/api/newsletter" "already subscribed" "POST" \
  '{"email":"admin@smpfineart.com"}'

print_section_results
