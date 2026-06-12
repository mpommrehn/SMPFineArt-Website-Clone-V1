#!/usr/bin/env bash
#
# Section C: SQL Injection (2 tests)
# ───────────────────────────────────
# Originating Prompt:
#   "Attempt SQL injection via gallery slug, artwork IDs,
#    and any string parameter that hits the database."
#
# What this tests:
#   Classic SQL injection payloads in URL parameters.
#   Prisma's parameterised queries should neutralise them.
#   We verify the server returns 404 (not found) or 401 (auth),
#   never 500 (unhandled crash = possible injection surface).
#

set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/test-helpers.sh" "$@"

yellow "SECTION C: SQL Injection Attempts"
echo "─────────────────────────────────────────────────────────────"

assert_status "C01: SQL injection via gallery slug → 404 (not 500)" \
  "$BASE_URL/api/galleries/';DROP%20TABLE%20galleries;--" "404"

assert_status "C02: SQL injection via page-content query param (unauthed → 401)" \
  "$BASE_URL/api/admin/page-content?page=home'%20OR%20'1'='1" "401"

print_section_results
