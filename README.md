# SMP Fine Art — AI-Built Gallery Website

**From Prompt to Production in Two Conversations**

This repository is a portfolio artifact of a complete, production-deployed web application built entirely through conversational AI — no hand-written code. It demonstrates what a Product Manager can build using [Abacus AI Agent](https://abacus.ai) as a collaborative development partner.

🌐 **Live site:** [smpfineart-gallery-odido2.abacusai.app](https://smpfineart-gallery-odido2.abacusai.app)  
📄 **Architecture deep-dive:** [ARCHITECTURE.md](./docs/ARCHITECTURE.md)  
🔒 **Security audit:** [SECURITY_AUDIT.md](./docs/SECURITY_AUDIT.md)  
🧪 **50-test security suite:** [security-tests/](./security-tests/)

---

## What This Is

A full-stack art gallery website for painter Susan M Pommrehn, featuring:

- **Public gallery** with image-focused responsive design
- **Admin panel** with full CMS — manage galleries, artworks, page content, submissions, newsletter signups
- **Image management** — upload, replace, reorder artwork via S3 presigned URLs
- **Contact form** with email notifications and rate limiting
- **Security hardening** — pen-tested, secrets-audited, 50-test regression suite

The entire application — every route, component, API endpoint, database schema, security measure, and deployment configuration — was authored by AI through natural-language conversation.

---

## The Build Story

This site was built across **two Abacus AI Agent conversations**. The prompts below are the actual instructions given to the AI. Everything else — architecture decisions, code, testing, deployment — was the AI's work.

### Conversation 1: Initial Build & Security Hardening

#### Prompt 1 — Project Kickoff

> *"I want to build a website like this https://www.smpfineart.com/ with the same content, to save money and make it easy to add more photos and text. Tell me about your capabilities to do that. Where should we host it to minimize costs?*
>
> *Give me some architectural ideas and technical proposals, with tradeoffs on cost, hosting flexibility, ease of content management. What's your best recommendation that the Deep Agent can build and easily maintain?"*

The AI proposed three options and recommended a hosted solution with an admin panel. I selected my preferences:

> *"1) Admin panel  
> 2) Yes, please, similar sections  
> 3) Same initial content, if you can pull it at full-resolution. Otherwise, use existing content as temporary placeholders and I will upload full resolution replacements and additional photos later.  
> 4) Emailed is fine. Susan@SMPFineArt.com."*

**Result:** The AI scraped the reference site for content and images, designed the database schema, built the full Next.js application with admin panel, integrated S3 for image storage, set up email notifications, and deployed to production — all from this single exchange.

#### Prompt 2 — Security Pen Testing

> *"Attack me! Act as a BlackHat pen tester and try to break through every endpoint. Rate yourself and the app honestly."*

**Result:** The AI ran a 29-test penetration battery against its own code, found vulnerabilities (unprotected GET endpoints, data leakage in public APIs, missing input sanitization), and fixed every issue. This became the foundation of the security test suite.

#### Prompt 3 — Security Deep Dive

> *"Deep security — act as a security auditor. I want you to go deeper on the security of every endpoint. Think about OWASP Top 10."*

**Result:** The AI added timing-safe authentication (dummy bcrypt for non-existent users), rate limiting on login/contact/newsletter, passphrase-strength password policy, and comprehensive input sanitization (`sanitize.ts` with HTML stripping, URI scheme blocking, type coercion).

---

### Conversation 2: Refinement, Content Management & Export

#### Prompt 4 — Artwork Management UI

> *"The site you built has several missing pictures compared to the original gallery. I will need to add those. Worse, several of the titles don't match the pictures — they were scrambled when you read in the gallery. I need the site design to be enhanced slightly to allow renaming and updating details about the artwork on the site (new title, change size, etc)."*

**Result:** The AI added inline editing for every artwork field (title, medium, dimensions, year) and hover-to-replace image upload — all within the existing gallery detail page.

#### Prompt 5 — Secrets Audit

> *"Check the code and repo for secrets. Tell me if you didn't keep them safe in a repository that no other code can reach."*

**Result:** The AI discovered the `.env` file was tracked in git, the seed script had a hardcoded admin password, and test accounts were lingering in the production database. It fixed all four findings: gitignored `.env`, parameterised the seed password, deleted test accounts, and created `.env.example`.

#### Prompt 6 — Branding Update

> *"In the site's home page, it says 'Contemporary Art by Susan M Pommrehn'. Change 'Contemporary Art' to 'Classical Oil Paintings'."*

**Result:** The AI found and updated the text in 4 source files plus the database, and verified the change deployed correctly.

#### Prompt 7 — CMS-Editable Content

> *"Where is the Gallery page subtitle 'Explore our curated collections of contemporary fine art'? I want to remove the word 'contemporary'. If so, how can we make it editable within the Admin panel?"*

**Result:** The AI made the gallery page title and subtitle database-driven, added a "Gallery Page" tab to the admin Content Editor, and seeded the initial values.

#### Prompt 8 — Security Test Export

> *"Export all the security-related work you've done: the 29 pen tests, all the other security checks I've had you do, and the security checks you have auto-generated. If you can preface each block of tests with the prompt I gave you, or that you auto-generated, even better."*

**Result:** The AI produced the 50-test executable bash suite and the narrative security audit document — the same files in this repository's `security-tests/` and `docs/` directories.

---

## Repository Structure

```
SMPFineArt-Website-Clone-V1/
├── README.md                    ← You are here
├── LICENSE                      ← Proprietary / View-only
│
├── docs/
│   ├── ARCHITECTURE.md          ← Technical deep-dive: stack, data model, security layers
│   └── SECURITY_AUDIT.md        ← Narrative report of all security work
│
├── security-tests/
│   ├── README.md                ← How to run, what each section covers
│   ├── run-all-tests.sh         ← Orchestrator: runs all 50 tests
│   ├── test-helpers.sh           ← Shared assertion functions
│   ├── section-a-auth-access.sh  ← 15 unauthenticated access tests
│   ├── section-b-xss.sh         ← 3 XSS injection tests
│   ├── section-c-sql-injection.sh ← 2 SQL injection tests
│   ├── section-d-path-traversal.sh ← 3 path traversal tests
│   ├── section-e-type-confusion.sh ← 3 type confusion tests
│   ├── section-f-data-leakage.sh  ← 6 data leakage tests
│   ├── section-g-headers.sh      ← 5 HTTP header tests
│   ├── section-h-enumeration.sh  ← 2 user enumeration tests
│   ├── section-i-secrets-audit.sh ← 7 static analysis tests
│   └── section-j-sanitization.sh  ← 4 input sanitization tests
│
├── src/                          ← Full application source code
│   ├── app/                      ← Pages & API routes
│   ├── lib/                      ← Utilities (auth, S3, sanitization, rate limiting)
│   ├── components/               ← Shared UI components
│   ├── prisma/                   ← Database schema
│   ├── scripts/                  ← Seed data & safe-seed guard
│   ├── public/                   ← Artwork images & static assets
│   └── .env.example              ← Required environment variables (no secrets)
│
└── .gitignore
```

---

## Architecture at a Glance

```
┌─────────────┐     ┌──────────────┐     ┌───────────┐
│  Visitor     │────▶│  Next.js 14  │────▶│ PostgreSQL│
│  Browser     │     │  App Router  │     │  (Prisma) │
└─────────────┘     └──────┬───────┘     └───────────┘
                           │
                    ┌──────┴───────┐
                    │  Middleware   │
                    │  • Auth guard │
                    │  • Security   │
                    │    headers    │
                    │  • Rate limit │
                    └──────┬───────┘
                           │
                    ┌──────┴───────┐
                    │   AWS S3     │
                    │  (images)    │
                    └──────────────┘
```

**Stack:** Next.js 14 · Prisma/PostgreSQL · NextAuth.js · AWS S3 · Tailwind CSS  
**Hosting:** Abacus AI platform (zero-cost hosting tier)  
**Deployment:** Git-based checkpointing with one-click deploy  

For the full technical deep-dive, see [ARCHITECTURE.md](./docs/ARCHITECTURE.md).

---

## Security Posture

**50 automated tests. 0 failures.** Run them yourself:

```bash
cd security-tests
./run-all-tests.sh https://smpfineart-gallery-odido2.abacusai.app
```

| Category | Tests | What It Validates |
|----------|-------|-------------------|
| Auth & Access Control | 15 | Every admin endpoint rejects unauthenticated requests |
| XSS Injection | 3 | Script tags stripped from all public form inputs |
| SQL Injection | 2 | Parameterised queries prevent injection via URL params |
| Path Traversal | 3 | ../../ and null bytes rejected before reaching DB/filesystem |
| Type Confusion | 3 | Arrays, objects, 10KB strings handled gracefully |
| Data Leakage | 6 | No internal IDs, storage paths, or timestamps in public APIs |
| Security Headers | 5 | HSTS, nosniff, Referrer-Policy, Permissions-Policy enforced |
| User Enumeration | 2 | Generic errors prevent email discovery |
| Secrets Audit | 7 | No hardcoded creds, .env gitignored, client bundles clean |
| Input Sanitization | 4 | javascript:/data: URIs blocked, empty fields rejected |

For the full narrative, see [SECURITY_AUDIT.md](./docs/SECURITY_AUDIT.md).

---

## Why This Matters (for my portfolio)

I'm a Product Manager who builds with AI. This project demonstrates:

1. **Prompt engineering as product specification** — clear, iterative prompts that produce a complete system
2. **AI as a development partner** — not just code generation, but architecture decisions, security auditing, and self-testing
3. **Production-grade output** — this isn't a demo; it's a live website with real content, real security, and real users
4. **Iterative refinement** — the conversation shows how to guide AI through bug fixes, feature additions, and hardening

The AI wrote every line of code. I wrote the prompts and made the product decisions.

---

## License

This repository is shared for **viewing and educational purposes only**.  
See [LICENSE](./LICENSE) for full terms. All rights reserved.

---

*Built with [Abacus AI Agent](https://abacus.ai) — April 2026*
