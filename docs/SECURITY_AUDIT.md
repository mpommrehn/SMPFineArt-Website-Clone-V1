# SMP Fine Art — Security Audit Report

**Site:** smpfineart-gallery-odido2.abacusai.app  
**Stack:** Next.js 14 · Prisma/PostgreSQL · NextAuth · AWS S3  
**Date:** April 2026  
**Author:** Abacus AI Agent (automated hardening + manual review)

---

## Executive Summary

This document records every security hardening measure applied to the SMP Fine Art gallery application across two development sprints, the test battery that validates each measure, and how to re-run the full regression suite.

**Totals:**  
- **~45 automated tests** across 10 categories (A–J)  
- **7 static analysis checks** (Section I) for secrets hygiene  
- **0 known open findings** at time of writing  

---

## 1 · How to Run the Tests

```bash
# From the nextjs_space directory:
chmod +x scripts/security-tests.sh

# Against local dev server (start the server first):
./scripts/security-tests.sh http://localhost:3000

# Against production:
./scripts/security-tests.sh https://smpfineart-gallery-odido2.abacusai.app
```

The script prints colour-coded PASS / FAIL for each test and exits with code 0 (all pass) or 1 (failures detected).

---

## 2 · Sprint 1 — Pen-Test Battery ("BlackHat Re-Attack")

### Originating Prompt
> *"Attack me! Act as a BlackHat pen tester and try to break through every endpoint. Rate yourself and the app honestly."*

The initial pen-test uncovered several weaknesses that were immediately fixed. The fixes are now permanently validated by Sections A–H and J of the test script.

### 2.1 Unauthenticated Access (Section A — 15 tests)

**Threat:** An unauthenticated attacker hits every admin API route directly.  
**Mitigation:** `getServerSession(authOptions)` check on every admin route; returns `401 Unauthorized`.  
**Coverage:**

| Test | Endpoint | Method | Expected |
|------|----------|--------|----------|
| A01 | `/api/admin/galleries` | GET | 401 |
| A02 | `/api/admin/galleries` | POST | 401 |
| A03 | `/api/admin/galleries/[id]` | GET | 401 |
| A04 | `/api/admin/galleries/[id]` | PUT | 401 |
| A05 | `/api/admin/galleries/[id]` | DELETE | 401 |
| A06 | `/api/admin/artworks` | POST | 401 |
| A07 | `/api/admin/artworks/[id]` | PUT | 401 |
| A08 | `/api/admin/artworks/[id]` | DELETE | 401 |
| A09 | `/api/admin/submissions` | GET | 401 |
| A10 | `/api/admin/newsletter-signups` | GET | 401 |
| A11 | `/api/admin/page-content` | GET | 401 |
| A12 | `/api/admin/page-content` | POST | 401 |
| A13 | `/api/admin/change-password` | POST | 401 |
| A14 | `/api/upload/presigned` | POST | 401 |
| A15 | `/api/auth/signup` | POST | 403 |

### 2.2 Cross-Site Scripting (Section B — 3 tests)

**Threat:** `<script>alert('xss')</script>` injected via contact form or newsletter.  
**Mitigation:** `sanitizeInput()` in `lib/sanitize.ts` strips HTML tags and trims whitespace before DB insert.  
**Tests:** B01 (name field), B02 (message field), B03 (email field).

### 2.3 SQL Injection (Section C — 2 tests)

**Threat:** `' OR 1=1 --` in URL slugs or query params.  
**Mitigation:** Prisma parameterised queries — no raw SQL exposed. Malformed slugs return 404, not 500.  
**Tests:** C01 (gallery slug), C02 (page-content query).

### 2.4 Path Traversal (Section D — 3 tests)

**Threat:** `../../etc/passwd` or null bytes in ID parameters.  
**Mitigation:** UUID validation + auth check runs before any file operation.  
**Tests:** D01 (gallery ID), D02 (artwork ID), D03 (null byte in slug).

### 2.5 Type Confusion & Oversized Payloads (Section E — 3 tests)

**Threat:** Arrays, objects, or 10 KB strings where a plain string is expected.  
**Mitigation:** `sanitizeInput()` coerces to string, truncates at 2000 characters, strips HTML.  
**Tests:** E01 (array name), E02 (object message), E03 (10 KB name).

### 2.6 Data Leakage (Section F — 6 tests)

**Threat:** Public gallery API responses accidentally include `cloudStoragePath`, `createdAt`, internal IDs, or submission UUIDs.  
**Mitigation:** Explicit field selection in Prisma queries (`select: { id: true, title: true, … }`); response body stripped.  
**Tests:** F01–F06 check that sensitive fields are absent from every public endpoint response.

### 2.7 HTTP Security Headers (Section G — 5 tests)

**Threat:** Missing HSTS, MIME-sniffing, or permissive Referrer-Policy.  
**Mitigation:** Custom `middleware.ts` sets headers on every response:  
- `Strict-Transport-Security: max-age=31536000; includeSubDomains`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy` (restrictive)  

**Note:** `X-Frame-Options` was intentionally removed to allow the Abacus AI Agent preview iframe.

### 2.8 User Enumeration (Section H — 2 tests)

**Threat:** Attacker probes login / newsletter endpoints to discover valid emails.  
**Mitigation:** Generic error messages on both login failure and duplicate newsletter signup.  
**Tests:** H01 (login), H02 (newsletter).

### 2.9 Input Sanitization (Section J — 4 tests)

**Threat:** `javascript:` URIs in image URLs, empty required fields, malformed emails.  
**Mitigation:** Server-side validation on all write endpoints.  
**Tests:** J01 (javascript: URI), J02 (data: URI), J03 (empty contact name), J04 (invalid email).

---

## 3 · Sprint 2 — Secrets Audit

### Originating Prompt
> *"Check the code and repo for secrets. Tell me if you didn't keep them safe in a repository that no other code can reach."*

### 3.1 Findings & Remediations

| # | Finding | Severity | Fix |
|---|---------|----------|-----|
| 1 | `.env` tracked in git | **Critical** | Removed from git tracking, added `.gitignore` |
| 2 | Admin password hardcoded in `seed.ts` | **High** | Replaced with `process.env.ADMIN_SEED_PASSWORD` |
| 3 | Test accounts (`john@doe.com`, 5× `testuser*`) in production DB | **Medium** | Deleted from database |
| 4 | No `.env.example` for developers | **Low** | Created with placeholder values |

### 3.2 Automated Validation (Section I — 7 tests)

These are static analysis checks that run against the project directory (not the live server):

| Test | Check |
|------|-------|
| I01 | `.env` is NOT tracked in git |
| I02 | No hardcoded passwords in `.ts` / `.tsx` files |
| I03 | No hardcoded API keys (`sk_live`, `sk_test`, `AKIA`) |
| I04 | `seed.ts` requires `ADMIN_SEED_PASSWORD` env var |
| I05 | `.env.example` exists |
| I06 | No `process.env` in client-side (`'use client'`) components |
| I07 | `.gitignore` excludes `.env` |

---

## 4 · Architecture Hardening Summary

### Authentication
- **NextAuth v4** with credentials provider, bcrypt password hashing
- Single admin account — public signup disabled (`403 Forbidden`)
- Session-protected admin routes (every handler checks `getServerSession`)

### Input Handling
- `lib/sanitize.ts`: `sanitizeInput()` strips HTML, truncates, coerces types
- Rate limiting via `lib/rate-limit.ts` on contact form and newsletter
- Prisma parameterised queries — zero raw SQL

### Transport & Headers
- HSTS, X-Content-Type-Options, Referrer-Policy, Permissions-Policy enforced in middleware
- HTTPS enforced in production via hosting platform

### Secrets Management
- All credentials in `.env` (gitignored)
- `.env.example` documents required variables
- No secrets in client bundles (verified by test I06)

---

## 5 · Known Limitations

1. **No CSRF tokens** — mitigated by SameSite cookies and API-only mutations (no form actions)
2. **No Content-Security-Policy** — would break inline styles from Tailwind; consider adding in a future sprint
3. **Rate limiting is in-memory** — resets on server restart; acceptable for single-admin site
4. **Shared dev/prod database** — admin should be careful with destructive operations in the admin panel

---

## 6 · Re-Running After Code Changes

Any time you modify an API route, middleware, or auth logic:

```bash
cd nextjs_space
./scripts/security-tests.sh http://localhost:3000
```

Add this to your CI/CD pipeline or run manually before each deployment.

---

*Generated by the SMP Fine Art security hardening process.*
