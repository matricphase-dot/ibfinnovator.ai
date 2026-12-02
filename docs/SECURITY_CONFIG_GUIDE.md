# Production Security Configuration & Deployment Guide

> **Auth Architecture:** 100% Pure Supabase Auth (Email/Password, Google OAuth PKCE, LinkedIn OIDC PKCE). Clerk and Prisma have been completely decommissioned (`lib/env.ts` rejects legacy Clerk assumptions).

This guide documents all Supabase, Cloudflare, Nginx, and Next.js security controls active in the repository and required in production.

---

## 1. Supabase Configuration

### A. Database Schema & RLS Hardening
Ensure [`supabase/PRODUCTION_SETUP_ROOT.sql`](../supabase/PRODUCTION_SETUP_ROOT.sql) (or all versioned migrations in `supabase/migrations/` through `20261022030000_phase_3_3_founder_analytics_rls.sql`) is applied:
- **Non-recursive Workspace Helper:** `public.is_workspace_member(ws_id, check_user)` (`SECURITY DEFINER`, `SET search_path TO ''`) prevents RLS recursion on `workspace_members`.
- **Channel & Message Scoping:** `public.can_access_channel(target_channel)` enforces workspace membership plus public/private channel membership checks. Channel messages use `room_type = 'CHANNEL'` (distinct from `'GENERAL'`).
- **Project & Plane Entity RLS:** `issues`, `pages`, `modules`, `labels`, `issue_labels`, `issue_comments`, and `issue_activities` are scoped to project founders and workspace members.
- **Profile Column Grants:** Explicit column-level `SELECT` grants on `public.profiles` for `authenticated` and `anon` (including `full_name` and public portfolio fields while excluding sensitive fields).
- **Atomic Issue Sequence IDs:** `public.set_issue_sequence_id()` uses `pg_advisory_xact_lock(hashtext(NEW.project_id::text))` to prevent duplicate `sequence_id` race conditions.

Verify contract parity before and after deployment:
```bash
npm run db:check
node scripts/verify-supabase.mjs
```

### B. Rotate `SUPABASE_SERVICE_ROLE_KEY` When Needed
`SUPABASE_SERVICE_ROLE_KEY` is restricted to server-only code (`lib/supabase/admin.ts`) and is **never** imported in `middleware.ts` or client bundles. Rotate it in **Supabase Dashboard -> Project Settings -> API** if a key was ever exposed, then update the environment variable in **Vercel -> Project Settings -> Environment Variables** and redeploy.

### C. OAuth Redirect Allowlist (Supabase Auth -> URL Configuration)
Configure the following in **Supabase Dashboard -> Authentication -> URL Configuration**:
- **Site URL:** `https://innovators-global.com`
- **Redirect URLs:**
  - `https://innovators-global.com/auth/callback`
  - `https://www.innovators-global.com/auth/callback`
  - `https://app.innovators-global.com/auth/callback`
  - `http://localhost:3000/auth/callback` (local development only)

---

## 2. Environment Variables Inventory

Defined and validated at runtime by [`lib/env.ts`](../lib/env.ts) (see also [`.env.local.example`](../.env.local.example)):

### Required for Core Functionality

| Variable | Scope | Description |
|---|---|---|
| `NEXT_PUBLIC_APP_URL` | Public (Client & Server) | Canonical base URL (e.g. `https://innovators-global.com` in prod, `http://localhost:3000` in dev) |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase project URL (`https://<project-ref>.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Supabase anon/publishable key |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server Only (SECRET)** | Used strictly in server-side admin client (`lib/supabase/admin.ts`) |

### Recommended / Optional for Production Scale & Observability

| Variable | Scope | Description |
|---|---|---|
| `DATABASE_URL` | **Server Only (SECRET)** | PostgreSQL connection string for DB smoke/migration tooling |
| `UPSTASH_REDIS_REST_URL` | **Server Only (SECRET)** | Upstash Redis REST URL for distributed rate limiting (`checkRateLimitAsync`) across PM2 cluster workers |
| `UPSTASH_REDIS_REST_TOKEN` | **Server Only (SECRET)** | Upstash Redis REST token |
| `RESEND_API_KEY` | **Server Only (SECRET)** | Resend API key for transactional email dispatch |
| `EMAIL_FROM` | Server Only | Sender header (e.g. `IBF <no-reply@innovators-global.com>`) |
| `NEXT_PUBLIC_SENTRY_DSN` | Public | Sentry DSN for client, server, and edge error telemetry |
| `SENTRY_AUTH_TOKEN` | Build Only (SECRET) | Enables Sentry sourcemap uploads during `npm run build` |
| `SENTRY_ORG` / `SENTRY_PROJECT` | Build Only | Sentry organization and project slugs |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` / `VAPID_SUBJECT` | Mixed | Optional Web Push VAPID keys |

---

## 3. Edge, Middleware & Transport Security Controls

### A. Cross-Subdomain Session Cookies & Redirect Sanitization (`lib/auth/domain.ts`, `middleware.ts`)
- **Shared Cookie Domain:** `.innovators-global.com` (`SameSite=Lax`, `Secure=true` in production) allows authenticated sessions established on `innovators-global.com` to carry seamlessly into `app.innovators-global.com`.
- **Open-Redirect Prevention (`sanitizeNext`):** Rejects protocol-relative (`//`), backslash (`/\`), non-HTTP(S) schemes, and untrusted external origins; restricts post-auth redirects to `https://app.innovators-global.com`, relative paths, or `localhost:3000` in development.
- **Presence Cookie:** `ibf_seen` is `httpOnly`, `sameSite: "lax"`, `secure: IS_PROD`, throttled to 60s updates.

### B. CSRF & Origin Validation (`middleware.ts`, `lib/security/csrf.ts`)
- State-changing requests (`POST`, `PUT`, `PATCH`, `DELETE`) to `/api/*` reject `sec-fetch-site: cross-site` with `403`.
- Browser `Origin` / `Referer` headers are validated against `innovators-global.com`, `www.innovators-global.com`, `app.innovators-global.com`, the active `Host` / `X-Forwarded-Host`, `NEXT_PUBLIC_APP_URL`, or `localhost`/`127.0.0.1`.

### C. Strict Content Security Policy & Isolation Headers (`next.config.ts`)
- **Pages:** `Content-Security-Policy` (`unsafe-eval` removed, `object-src 'none'`, `frame-ancestors 'none'`, `base-uri 'self'`, `form-action 'self'`, `upgrade-insecure-requests`), `Strict-Transport-Security` (2-year `includeSubDomains; preload`), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-origin`, `Origin-Agent-Cluster: ?1`.
- **API Routes (`/api/:path*`):** `Cache-Control: private, no-store, max-age=0`, `Referrer-Policy: no-referrer`, `X-Content-Type-Options: nosniff`, `Cross-Origin-Resource-Policy: same-origin`.

### D. Upload, URL & Email Hardening
- **Uploads (`lib/upload.ts`):** Magic-byte signature checks, folder path sanitization, MIME/size enforcement, private bucket access via RLS & short-lived signed URLs.
- **URL Validation (`lib/security/url.ts`):** Blocks `javascript:`, `data:`, `blob:`, and credential-spoofing URLs across profiles, onboarding, and attachments.
- **Email Safety (`lib/security/email.ts`, `lib/email/client.ts`):** Strips `\r`/`\n` and control characters from subjects to block header injection.
