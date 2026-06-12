# Architecture Deep Dive

This document provides a detailed technical overview of the SMP Fine Art gallery website for anyone reviewing the codebase.

---

## 1. Application Layer Model

```
                    ┌──────────────────────────┐
                    │      Next.js 14           │
                    │      (App Router)         │
                    ├──────────────────────────┤
                    │                          │
  Public Pages ─────┤  Server Components       │──── Prisma ──── PostgreSQL
  (SSR / SSG)       │  (page.tsx files)        │
                    │                          │
  Admin Pages ──────┤  Client Components       │──── fetch() ──── API Routes
  (CSR)             │  ('use client')          │
                    │                          │
                    ├──────────────────────────┤
                    │  API Routes              │──── Prisma ──── PostgreSQL
                    │  (app/api/*)             │──── S3 SDK ──── AWS S3
                    │                          │──── fetch() ──── Abacus Notif API
                    ├──────────────────────────┤
                    │  Middleware               │
                    │  (Security + Auth Guard)  │
                    └──────────────────────────┘
```

### Rendering Strategy

| Page | Strategy | Why |
|------|----------|-----|
| Home (`/`) | Server Component + DB fetch | Dynamic hero content from PageContent table |
| Gallery (`/gallery`) | Server Component + DB fetch | Real-time gallery listings |
| Gallery Detail (`/gallery/[slug]`) | SSG with `generateStaticParams` + `force-dynamic` | Pre-renders known slugs, revalidates on request |
| About (`/about`) | Server Component + DB fetch | Dynamic bio content |
| Contact (`/contact`) | Client Component | Interactive form with local state |
| Admin pages | Client Components | Heavy interactivity (CRUD, uploads, inline editing) |

---

## 2. Authentication Architecture

```
Browser ──► middleware.ts ──► Check JWT token
                │                  │
                │        ┌─── Has valid admin token? ───┐
                │        │                              │
                │       YES                             NO
                │        │                              │
                │   Pass through               Redirect to /admin/login
                │        │
                ▼        ▼
         API Route / Page renders
                │
                └──► getServerSession(authOptions)
                         │
                    Double-check role === 'admin'
```

**Key design decisions:**
- **JWT strategy** (not database sessions) — stateless, no session table queries
- **Middleware** handles route-level gating before any page/API code runs
- **API routes** independently verify session as defense-in-depth
- **No public registration** — `/api/signup` returns 403
- **Password hashing** — bcrypt with cost factor 12

---

## 3. Security Layers

### Layer 1: Network (Middleware)
```
Every request
    │
    ├── Set security headers (HSTS, nosniff, referrer-policy, permissions-policy)
    ├── Strip X-Powered-By
    └── If /admin/* (not /admin/login):
            └── Verify JWT → redirect if invalid
```

### Layer 2: Application (API Routes)
```
Every admin API request
    │
    ├── getServerSession() → 401 if no session
    ├── Check role === 'admin' → 401 if not admin
    ├── Check Content-Length → 413 if > 100KB
    ├── Parse JSON body
    └── Sanitize every field through lib/sanitize.ts
            ├── sanitizeText() → strip HTML, null bytes, enforce length
            ├── sanitizeId() → validate CUID format
            ├── sanitizeSlug() → [a-z0-9-] only
            ├── sanitizeImageUrl() → block javascript:/data: URIs
            └── sanitize{Year,Price,Dimensions,Boolean}() → strict types
```

### Layer 3: Rate Limiting (In-Memory)
```
lib/rate-limit.ts
    │
    ├── Login: 10 attempts / 15 min / email
    ├── Contact form: 5 submissions / 15 min / IP
    ├── Newsletter: 3 signups / 15 min / IP
    └── Password change: 5 attempts / 1 hour / IP
```

### Layer 4: Data (Prisma + Response Shaping)
```
Public API responses
    │
    └── Strip: id, createdAt, updatedAt, cloudStoragePath, galleryId
        Keep: title, imageUrl, medium, dimensions, year, slug, name
```

---

## 4. File Upload Flow

```
Admin Browser                    API Server                    AWS S3
     │                               │                           │
     │ 1. POST /api/upload/presigned │                           │
     │   {fileName, contentType}     │                           │
     │ ─────────────────────────────►│                           │
     │                               │ 2. PutObjectCommand       │
     │                               │    getSignedUrl()         │
     │                               │ ─────────────────────────►│
     │                               │◄───── presigned URL ──────│
     │◄── {uploadUrl, cloud_path} ───│                           │
     │                               │                           │
     │ 3. PUT uploadUrl              │                           │
     │    (direct browser → S3)      │                           │
     │ ──────────────────────────────────────────────────────────►│
     │◄──────────────────────────── 200 OK ──────────────────────│
     │                               │                           │
     │ 4. POST /api/admin/artworks   │                           │
     │    {imageUrl, cloudPath, ...}  │                           │
     │ ─────────────────────────────►│                           │
     │                               │ 5. prisma.artwork.create  │
     │◄──── {artwork} ──────────────│                           │
```

Browser uploads directly to S3 — the server never touches the file bytes.

---

## 5. Database Schema Relationships

```
  User (admin accounts)
    │
    │  NextAuth tables:
    ├── Account
    ├── Session
    └── VerificationToken

  Gallery ──┐
    │        │ 1:many
    │        ▼
    │    Artwork
    │      • title, imageUrl, cloudStoragePath
    │      • medium, dimensions, year
    │      • isFeatured, isAvailable, isPublic
    │
  PageContent (key-value store for CMS pages)
    • page: 'home' | 'about'
    • content: JSON string

  ContactSubmission (form entries)
  NewsletterSignup (subscriber emails)
```

---

## 6. Key Design Decisions

### Why server components for public pages?
Artwork data is fetched once on the server and rendered as HTML — zero client-side API calls for the gallery browsing experience. Faster initial load, better SEO, smaller JS bundles.

### Why client components for admin?
Admin pages need heavy interactivity: inline editing, drag-and-drop uploads, real-time state management. Client components with `fetch()` to API routes give the best UX here.

### Why JWT instead of database sessions?
The admin panel has exactly one user. JWT avoids a database round-trip on every request, and the stateless nature simplifies the deployment architecture.

### Why in-memory rate limiting instead of Redis?
For a single-artist portfolio site, in-memory rate limiting is sufficient. If the site ever needs horizontal scaling, the rate limiter can be swapped for Redis without changing the API surface (same `rateLimit()` function signature).

### Why presigned S3 uploads instead of server-side upload?
The server never touches image bytes — they go directly from the admin's browser to S3. This keeps the server lightweight, avoids memory pressure from large files, and removes a potential denial-of-service vector.

### Why sanitize on every route instead of a global middleware?
Each route knows its own field semantics (a title has different rules than a slug or an image URL). Centralized field-level sanitizers in `lib/sanitize.ts` are called explicitly in each route, making the security contract visible and auditable at every endpoint.

---

## 7. Codebase Statistics

| Metric | Count |
|--------|-------|
| TypeScript source lines | ~4,600 |
| API routes | 16 (9 admin, 5 public, 1 auth, 1 upload) |
| Prisma models | 7 |
| Self-hosted artwork images | 33 |
| Sanitization functions | 9 |
| Rate-limited endpoints | 4 |
| Security headers | 5 |
| Pen-test scenarios passed | 29/29 |
