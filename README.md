# IBF — Innovator Bridge Foundry

A full-stack Startup Operating System and founder/talent collaboration platform built with **Next.js 15 (App Router)**, **Pure Supabase Auth**, **PostgreSQL (with Row Level Security & pgvector)**, **Supabase Realtime**, and **TypeScript**.

---

## Architecture Overview

```
                                  +-----------------------------+
                                  |     Next.js 15 App Router   |
                                  |     (React 19 + TypeScript) |
                                  +--------------+--------------+
                                                 |
                       +-------------------------+-------------------------+
                       |                                                   |
                       v                                                   v
         +---------------------------+                       +---------------------------+
         |      Supabase Auth        |                       |    Supabase Database      |
         |  - Email & Password       |                       |  - 35 Production Tables   |
         |  - Google OAuth (PKCE)    |                       |  - Strict Row Level Sec.  |
         |  - LinkedIn OIDC (PKCE)   |                       |  - Realtime Publications  |
         |  - Cross-Subdomain Cookie |                       |  - pgvector Embeddings    |
         +-------------+-------------+                       +-------------+-------------+
                       |                                                   |
                       +-------------------------+-------------------------+
                                                 |
                                                 v
                                  +-----------------------------+
                                  |      Supabase Storage       |
                                  |  - avatars (public)         |
                                  |  - service-portfolios (pub) |
                                  |  - resumes (private RLS)    |
                                  |  - project-files (private)  |
                                  |  - team-files (private)     |
                                  +-----------------------------+
```

### Key Highlights
- **100% Pure Supabase Auth**: Unified session management using `@supabase/ssr` cookies and `auth.getUser()` with shared cross-subdomain cookies (`.innovators-global.com` in production).
- **Multi-Domain Routing (`middleware.ts` & `lib/auth/domain.ts`)**:
  - Marketing & Public Apex (`https://innovators-global.com`): public landing, `/projects`, `/projects/[id]`, `/@username` public portfolios (`/portfolio/[username]`), `/help`, `/privacy`, and `/auth/*`.
  - Authenticated Workspace (`https://app.innovators-global.com`): `/dashboard`, `/your-issues`, `/projects/[id]/{board,list,cycles,modules,pages,analytics,settings}`, `/chat/*`, `/team/*`, `/meetings`, `/analytics`, `/notifications`, `/applications`, `/bookmarks`, and `/settings`.
- **IBF Plane Workspace Engine (`components/ibf/`)**: Workspaces, projects, 5-lane Kanban board, high-density list view, side-peek issue drawer with subtasks/comments/activities, sprint cycles, feature modules, collaborative markdown pages, and `Cmd+K` command palette.
- **Real-Time Team Chat (`components/chat/`)**: Workspace channels (`#general`, private channels, project channels), threaded replies, emoji reactions, direct messages, and Supabase Realtime WebSocket synchronization.
- **Bulletproof User Lifecycle & Tenant Isolation**: Security-definer Postgres trigger `handle_new_user()`, non-recursive `is_workspace_member()` / `can_access_channel()` helpers, and RLS enforced across all 35 tables.
- **Automated Health Verification**: Zero-dependency Node.js verification scripts (`npm run db:check`, `node scripts/verify-supabase.mjs`) for continuous schema contract checks.

> **Domain Note:** Although this repository is named `matricphase-dot/ibfinnovator.ai`, the domain `ibfinnovator.ai` is not currently registered in DNS/RDAP; production application routing, Nginx configs, and cookie domains target `innovators-global.com` and `app.innovators-global.com`.

---

## Getting Started

### Prerequisites
- Node.js >= 22.0.0 (see `.node22-version`)
- npm
- Supabase account & project

### 1. Clone & Install
```bash
git clone https://github.com/matricphase-dot/ibfinnovator.ai.git
cd ibfinnovator.ai
npm install
```

### 2. Configure Environment Variables
Copy the example environment template:
```bash
cp .env.local.example .env.local
```

Fill in your project values in `.env.local`:
```env
# Application
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Supabase (Pure Auth + Database + Storage)
DATABASE_URL=postgresql://postgres.<your-project-ref>:<password>@<pooler-host>:5432/postgres
NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>

# Email Dispatch (Resend)
RESEND_API_KEY=<your-resend-api-key>
EMAIL_FROM="IBF <no-reply@innovators-global.com>"

# Optional Distributed Rate Limiting (Upstash Redis)
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=

# Monitoring (Sentry - Optional)
NEXT_PUBLIC_SENTRY_DSN=
SENTRY_AUTH_TOKEN=
SENTRY_ORG=
SENTRY_PROJECT=
```

### 3. Deploy Database Schema

For a fresh Supabase project, paste the complete contents of [`supabase/PRODUCTION_SETUP_ROOT.sql`](./supabase/PRODUCTION_SETUP_ROOT.sql) into **SQL Editor -> New query** and run it. For an existing project, apply the versioned migrations in [`supabase/migrations/`](./supabase/migrations/) through a preview branch or the Supabase CLI first; the root artifact also contains the reconciliation contract and is safe to rerun.

Verify the committed contract before deployment:

```bash
npm run db:check
npm run typecheck
```

With a local Supabase stack running, execute the fresh-install and upgrade assertions with:

```bash
npm run db:test
```

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Authentication Flow

1. **Sign-up (`/auth/signup`)**:
   - Supports Email/Password, Google OAuth, and LinkedIn OIDC.
   - On completion, `auth.users` triggers `handle_new_user()` which provisions the corresponding row in `public.profiles`.
   - New users are redirected to `/auth/choose-role`.

2. **Role Selection & Onboarding (`/auth/choose-role` & `/auth/complete-onboarding`)**:
   - Users select their role (`FOUNDER` or `STUDENT`).
   - Completes role-specific profiles and startup details atomically via `finalize_onboarding()`.

3. **Sign-in (`/auth/signin`)**:
   - Email/password authentication or direct one-click OAuth login.
   - Redirects to `/auth/choose-role` if onboarding is incomplete, or directly to `/dashboard` (on `app.innovators-global.com` in production).

4. **Password Recovery (`/auth/forgot-password` & `/auth/reset-password`)**:
   - Self-service recovery flow via Supabase password reset emails.
   - Authenticated password changes available under `/settings`.

---

## Project Structure

```
├── app/                         # Next.js App Router pages and API routes (38 pages, 61 API routes)
│   ├── auth/                    # Sign-in, sign-up, callback, password reset, onboarding
│   ├── api/                     # REST endpoints (workspace, issues, cycles, modules, pages, chat, projects, etc.)
│   ├── dashboard/               # Workspace root dashboard
│   ├── projects/                # Public directory, project detail, and board/list/cycles/modules/pages/analytics/settings
│   ├── your-issues/             # Cross-project assigned issues triage
│   ├── chat/                    # Workspace channels, threads, general room, and direct messaging
│   ├── team/                    # Team collaboration rooms, tasks, and files
│   ├── portfolio/[username]/    # Public /@username portfolios (rewritten by middleware.ts)
│   ├── meetings/, analytics/, notifications/, applications/, bookmarks/, verify/[code]/
│   └── settings/, help/, privacy/, offline/
├── components/
│   ├── ibf/                     # IBF Plane Engine UI (board, list, issues, cycles, modules, pages, layout, ui)
│   ├── chat/                    # Real-time channel sidebar, timeline, post actions, reactions, thread drawer
│   ├── pm/                      # Workspace orchestrator & legacy compatibility shims
│   └── ...                      # Shared UI components (AppShell, NavBar, OnboardingWizard, ProfileView, etc.)
├── lib/                         # Core business logic and database adapters
│   ├── auth/                    # Session verification (`requireUser`), domain routing (`domain.ts`), identity
│   ├── supabase/                # Server, browser, client, public, and admin clients + generated types
│   ├── realtime/                # Supabase Realtime project subscription hooks
│   ├── security/                # CSRF, URL validation, email sanitization, admin helpers
│   ├── email/                   # Resend client, dispatcher, and React email templates
│   └── env.ts, api.ts, rate-limit.ts, upload.ts, workspace.ts, matching.ts
├── scripts/                     # Verification and database test scripts
├── supabase/                    # Canonical SQL setup (`PRODUCTION_SETUP_ROOT.sql`), migrations, and TAP smoke tests
└── docs/                        # Architecture, build plans, plane engine specs, security, and deployment guides
```

---

## Useful Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Next.js local development server (`0.0.0.0:3000`) |
| `npm run build` | Compiles the production build and validates all TypeScript types |
| `npm run start` | Starts the production server |
| `npm run typecheck` | Runs `tsc --noEmit` across the codebase |
| `node scripts/verify-supabase.mjs` | Verifies the deployed Supabase project and storage buckets |
| `npm run db:check` | Checks the root SQL, forward migrations, generated types, smoke assertions, and column grants |
| `npm run db:test` | Resets a local Supabase stack and runs database smoke tests |
| `node scripts/build-setup-sql.mjs` | Verifies that the root artifact contains the immutable reconciliation migration |

---

## Production Deployment & Documentation

- **Vercel Deployment**: Configure `innovators-global.com`, `www.innovators-global.com`, and `app.innovators-global.com` as domains in your Vercel project with production environment variables.
- **Production Readiness Checklist**: See [`docs/PRODUCTION_READINESS.md`](./docs/PRODUCTION_READINESS.md).
- **Security Configuration Guide**: See [`docs/SECURITY_CONFIG_GUIDE.md`](./docs/SECURITY_CONFIG_GUIDE.md).
- **IBF Plane Engine Blueprints**: See [`docs/ibf-plane-engine/README.md`](./docs/ibf-plane-engine/README.md).
- **Master Build Plan**: See [`docs/build-plan/master-plan.md`](./docs/build-plan/master-plan.md).
