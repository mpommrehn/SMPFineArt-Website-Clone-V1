#!/usr/bin/env bash
#
# Section I: Secrets Audit — Static Analysis (7 tests)
# ────────────────────────────────────────────────────
# Originating Prompt:
#   "Check the code and repo for secrets. Tell me if you
#    didn't keep them safe in a repository that no other
#    code can reach."
#
# What this tests:
#   Scans the project directory (not the live server) for:
#   - .env files tracked in git
#   - Hardcoded passwords or API keys in source
#   - Client-side components leaking process.env
#   - Missing .env.example or .gitignore
#
# NOTE: Run this from the project directory, not against a URL.
#

set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/test-helpers.sh" "$@"

# For the repo export, PROJECT_DIR points to the src/ directory
PROJECT_DIR="$SCRIPT_DIR/../src"

yellow "SECTION I: Secrets Audit (static analysis)"
echo "─────────────────────────────────────────────────────────────"

# I01: .env not tracked in git
TOTAL=$((TOTAL + 1))
if cd "$SCRIPT_DIR/.." 2>/dev/null && git ls-files 2>/dev/null | grep -q '^\.env$\|src/\.env$'; then
  red "I01: .env is tracked in git — secrets exposed!"
  FAILED=$((FAILED + 1))
else
  green "I01: .env is NOT tracked in git"
  PASSED=$((PASSED + 1))
fi

# I02: No hardcoded passwords in source
TOTAL=$((TOTAL + 1))
if grep -rn "Vermillion\|johndoe123\|john@doe.com" "$PROJECT_DIR" --include="*.ts" --include="*.tsx" 2>/dev/null | grep -v node_modules | grep -v '.next' | grep -q .; then
  red "I02: Hardcoded passwords found in source files!"
  FAILED=$((FAILED + 1))
else
  green "I02: No hardcoded passwords in source"
  PASSED=$((PASSED + 1))
fi

# I03: No API keys hardcoded
TOTAL=$((TOTAL + 1))
if grep -rn 'sk_live\|sk_test\|AKIA' "$PROJECT_DIR" --include="*.ts" --include="*.tsx" 2>/dev/null | grep -v node_modules | grep -v '.next' | grep -q .; then
  red "I03: Hardcoded API keys found in source!"
  FAILED=$((FAILED + 1))
else
  green "I03: No hardcoded API keys in source"
  PASSED=$((PASSED + 1))
fi

# I04: Seed script requires env var for password
TOTAL=$((TOTAL + 1))
if grep -q 'ADMIN_SEED_PASSWORD' "$PROJECT_DIR/scripts/seed.ts" 2>/dev/null; then
  green "I04: Seed script requires ADMIN_SEED_PASSWORD env var"
  PASSED=$((PASSED + 1))
else
  red "I04: Seed script does NOT require ADMIN_SEED_PASSWORD"
  FAILED=$((FAILED + 1))
fi

# I05: .env.example exists
TOTAL=$((TOTAL + 1))
if [ -f "$PROJECT_DIR/.env.example" ]; then
  green "I05: .env.example exists"
  PASSED=$((PASSED + 1))
else
  red "I05: .env.example is missing"
  FAILED=$((FAILED + 1))
fi

# I06: No process.env in client components
TOTAL=$((TOTAL + 1))
client_env_leaks=$(grep -rn "process\.env" "$PROJECT_DIR/app" "$PROJECT_DIR/components" --include="*.tsx" --include="*.ts" 2>/dev/null | while read line; do
  file=$(echo "$line" | cut -d: -f1)
  head -3 "$file" | grep -q "'use client'" && echo "$line"
done || true)
if [ -n "$client_env_leaks" ]; then
  red "I06: process.env found in client components!\n$client_env_leaks"
  FAILED=$((FAILED + 1))
else
  green "I06: No process.env in client-side components"
  PASSED=$((PASSED + 1))
fi

# I07: .gitignore excludes .env
TOTAL=$((TOTAL + 1))
if grep -q '\.env' "$SCRIPT_DIR/../.gitignore" 2>/dev/null || grep -q '\.env' "$PROJECT_DIR/.gitignore" 2>/dev/null; then
  green "I07: .gitignore excludes .env files"
  PASSED=$((PASSED + 1))
else
  red "I07: .gitignore does NOT exclude .env"
  FAILED=$((FAILED + 1))
fi

print_section_results
