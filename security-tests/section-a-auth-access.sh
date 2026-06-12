#!/usr/bin/env bash
#
# Section A: Authentication & Access Control (15 tests)
# ─────────────────────────────────────────────────────
# Originating Prompt:
#   "Run a full BlackHat-level re-attack battery testing
#    unauthenticated access to every admin endpoint."
#
# What this tests:
#   Every admin API route is hit WITHOUT a session cookie.
#   Each must return 401 Unauthorized (or 403 for disabled signup).
#   If any returns 200, the admin panel is wide open.
#

set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/test-helpers.sh" "$@"

yellow "SECTION A: Authentication & Access Control (Unauthenticated)"
echo "─────────────────────────────────────────────────────────────"

assert_status "A01: GET /api/admin/galleries without auth → 401" \
  "$BASE_URL/api/admin/galleries" "401"

assert_status "A02: POST /api/admin/galleries without auth → 401" \
  "$BASE_URL/api/admin/galleries" "401" "POST" \
  '{"name":"Hacked","slug":"hacked"}'

assert_status "A03: GET /api/admin/galleries/[id] without auth → 401" \
  "$BASE_URL/api/admin/galleries/fake-id" "401"

assert_status "A04: PUT /api/admin/galleries/[id] without auth → 401" \
  "$BASE_URL/api/admin/galleries/fake-id" "401" "PUT" \
  '{"name":"Hacked"}'

assert_status "A05: DELETE /api/admin/galleries/[id] without auth → 401" \
  "$BASE_URL/api/admin/galleries/fake-id" "401" "DELETE"

assert_status "A06: POST /api/admin/artworks without auth → 401" \
  "$BASE_URL/api/admin/artworks" "401" "POST" \
  '{"title":"Hacked","imageUrl":"/test.jpg","galleryId":"fake"}'

assert_status "A07: PUT /api/admin/artworks/[id] without auth → 401" \
  "$BASE_URL/api/admin/artworks/fake-id" "401" "PUT" \
  '{"title":"Hacked"}'

assert_status "A08: DELETE /api/admin/artworks/[id] without auth → 401" \
  "$BASE_URL/api/admin/artworks/fake-id" "401" "DELETE"

assert_status "A09: GET /api/admin/submissions without auth → 401" \
  "$BASE_URL/api/admin/submissions" "401"

assert_status "A10: GET /api/admin/newsletter-signups without auth → 401" \
  "$BASE_URL/api/admin/newsletter-signups" "401"

assert_status "A11: GET /api/admin/page-content without auth → 401" \
  "$BASE_URL/api/admin/page-content?page=home" "401"

assert_status "A12: POST /api/admin/page-content without auth → 401" \
  "$BASE_URL/api/admin/page-content" "401" "POST" \
  '{"page":"home","content":"{}"}'

# A13: change-password may return 429 if rate-limited — both block unauthed access
TOTAL=$((TOTAL + 1))
a13_status=$(curl -s -o /dev/null -w "%{http_code}" -X POST \
  -H "Content-Type: application/json" \
  -d '{"currentPassword":"x","newPassword":"y"}' \
  "$BASE_URL/api/admin/change-password" 2>/dev/null)
if [ "$a13_status" = "401" ] || [ "$a13_status" = "429" ]; then
  green "A13: POST /api/admin/change-password without auth → blocked (HTTP $a13_status)"
  PASSED=$((PASSED + 1))
else
  red "A13: POST /api/admin/change-password without auth (expected 401 or 429, got $a13_status)"
  FAILED=$((FAILED + 1))
fi

assert_status "A14: POST /api/upload/presigned without auth → 401" \
  "$BASE_URL/api/upload/presigned" "401" "POST" \
  '{"fileName":"evil.jpg","contentType":"image/jpeg"}'

assert_status "A15: Public signup disabled → 403" \
  "$BASE_URL/api/signup" "403" "POST" \
  '{"email":"attacker@evil.com","password":"password123","name":"Attacker"}'

print_section_results
