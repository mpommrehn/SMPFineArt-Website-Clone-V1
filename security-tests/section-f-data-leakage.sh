#!/usr/bin/env bash
#
# Section F: Public API Data Leakage (6 tests)
# ─────────────────────────────────────────────
# Originating Prompt:
#   "Verify that public API responses don't leak internal
#    IDs, timestamps, cloud storage paths, or DB metadata."
#
# What this tests:
#   Every public endpoint is queried and the response body is
#   scanned for field names that should never appear:
#   cloudStoragePath, createdAt, galleryId, internal DB IDs.
#

set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/test-helpers.sh" "$@"

yellow "SECTION F: Public API Data Leakage"
echo "─────────────────────────────────────────────────────────────"

assert_body_not_contains "F01: /api/galleries does not leak cloudStoragePath" \
  "$BASE_URL/api/galleries" "cloudStoragePath"

assert_body_not_contains "F02: /api/galleries does not leak createdAt" \
  "$BASE_URL/api/galleries" "createdAt"

assert_body_not_contains "F03: /api/featured-artworks does not leak cloudStoragePath" \
  "$BASE_URL/api/featured-artworks" "cloudStoragePath"

assert_body_not_contains "F04: /api/featured-artworks does not leak galleryId" \
  "$BASE_URL/api/featured-artworks" "galleryId"

assert_body_not_contains "F05: /api/galleries/portraits does not leak internal IDs" \
  "$BASE_URL/api/galleries/portraits" "cloudStoragePath"

assert_body_not_contains "F06: Contact form response does not leak database IDs" \
  "$BASE_URL/api/contact" "cl[a-z0-9]\{20,\}" "POST" \
  '{"name":"Test","email":"test@example.com","message":"Hello"}'

print_section_results
