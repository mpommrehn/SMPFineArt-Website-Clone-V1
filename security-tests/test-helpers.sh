#!/usr/bin/env bash
#
# Shared test helpers for the SMP Fine Art Security Test Suite
# Source this file at the top of each section script.
#

BASE_URL="${1:-http://localhost:3000}"
PASSED=0
FAILED=0
TOTAL=0

green() { printf "\033[32m✓ PASS\033[0m %s\n" "$1"; }
red()   { printf "\033[31m✗ FAIL\033[0m %s\n" "$1"; }
yellow(){ printf "\033[33m⚠ INFO\033[0m %s\n" "$1"; }

assert_status() {
  local desc="$1" url="$2" expected="$3" method="${4:-GET}" data="${5:-}"
  TOTAL=$((TOTAL + 1))
  if [ "$method" = "GET" ]; then
    actual=$(curl -s -o /dev/null -w "%{http_code}" "$url" 2>/dev/null)
  elif [ "$method" = "DELETE" ]; then
    actual=$(curl -s -o /dev/null -w "%{http_code}" -X DELETE "$url" 2>/dev/null)
  else
    actual=$(curl -s -o /dev/null -w "%{http_code}" -X "$method" \
      -H "Content-Type: application/json" -d "$data" "$url" 2>/dev/null)
  fi
  if [ "$actual" = "$expected" ]; then
    green "$desc (HTTP $actual)"
    PASSED=$((PASSED + 1))
  else
    red "$desc (expected $expected, got $actual)"
    FAILED=$((FAILED + 1))
  fi
}

assert_body_contains() {
  local desc="$1" url="$2" pattern="$3" method="${4:-GET}" data="${5:-}"
  TOTAL=$((TOTAL + 1))
  if [ "$method" = "GET" ]; then
    body=$(curl -s "$url" 2>/dev/null)
  else
    body=$(curl -s -X "$method" -H "Content-Type: application/json" -d "$data" "$url" 2>/dev/null)
  fi
  if echo "$body" | grep -qi "$pattern"; then
    green "$desc"
    PASSED=$((PASSED + 1))
  else
    red "$desc (pattern '$pattern' not found)"
    FAILED=$((FAILED + 1))
  fi
}

assert_body_not_contains() {
  local desc="$1" url="$2" pattern="$3" method="${4:-GET}" data="${5:-}"
  TOTAL=$((TOTAL + 1))
  if [ "$method" = "GET" ]; then
    body=$(curl -s "$url" 2>/dev/null)
  else
    body=$(curl -s -X "$method" -H "Content-Type: application/json" -d "$data" "$url" 2>/dev/null)
  fi
  if echo "$body" | grep -qi "$pattern"; then
    red "$desc (found '$pattern' — should not be present)"
    FAILED=$((FAILED + 1))
  else
    green "$desc"
    PASSED=$((PASSED + 1))
  fi
}

assert_header() {
  local desc="$1" url="$2" header="$3" expected="$4"
  TOTAL=$((TOTAL + 1))
  actual=$(curl -s -I "$url" 2>/dev/null | grep -i "^$header:" | head -1 | sed 's/^[^:]*: //' | tr -d '\r')
  if echo "$actual" | grep -qi "$expected"; then
    green "$desc ($actual)"
    PASSED=$((PASSED + 1))
  else
    red "$desc (expected '$expected', got '$actual')"
    FAILED=$((FAILED + 1))
  fi
}

assert_no_header() {
  local desc="$1" url="$2" header="$3"
  TOTAL=$((TOTAL + 1))
  found=$(curl -s -I "$url" 2>/dev/null | grep -ci "^$header:" || true)
  if [ "$found" = "0" ]; then
    green "$desc"
    PASSED=$((PASSED + 1))
  else
    red "$desc (header '$header' is present but should not be)"
    FAILED=$((FAILED + 1))
  fi
}

print_section_results() {
  echo ""
  echo "  Section results: $PASSED passed / $FAILED failed / $TOTAL total"
  echo ""
  if [ "$FAILED" -gt 0 ]; then exit 1; else exit 0; fi
}
