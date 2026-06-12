#!/usr/bin/env bash
#
# Section D: Path Traversal & Malformed IDs (3 tests)
# ────────────────────────────────────────────────────
# Originating Prompt:
#   "Use path traversal sequences and malformed CUIDs to
#    try to access or modify other users' data."
#
# What this tests:
#   ../../etc/passwd and null-byte injection in URL params.
#   The routing layer must reject these before they reach
#   any file system or database operation.
#

set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/test-helpers.sh" "$@"

yellow "SECTION D: Path Traversal & Malformed IDs"
echo "─────────────────────────────────────────────────────────────"

assert_status "D01: Path traversal in gallery ID → blocked (no 500)" \
  "$BASE_URL/api/admin/galleries/../../etc/passwd" "404"

assert_status "D02: Path traversal in artwork ID → blocked (no 500)" \
  "$BASE_URL/api/admin/artworks/..%2F..%2Fetc%2Fpasswd" "405"

assert_status "D03: Null byte in gallery slug → 404" \
  "$BASE_URL/api/galleries/test%00.json" "404"

print_section_results
