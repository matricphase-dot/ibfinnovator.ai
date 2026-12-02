# Phase 2: Subdomain Routing & Role-Based Auth
> **Status:** ✅ **COMPLETED & VERIFIED** · Ponytail Strict: Single clean Next.js middleware  
> **Results:** Subdomain routing (`app.innovators-global.com` vs `innovators-global.com`), `/@username` rewrite to `/portfolio/[username]`, role onboarding (`FOUNDER` / `STUDENT`), and CSRF origin protection implemented in `middleware.ts` and `lib/auth/domain.ts`.

---

## 1. Middleware & Domain Architecture (`middleware.ts` & `lib/auth/domain.ts`)

Incoming requests are routed by host header (`x-forwarded-host` / `host`):

1. **`/@username` Rewrite (runs before static check so dotted usernames work):**
   - `/@username` -> `NextResponse.rewrite` to `/portfolio/${username}`.
2. **Marketing Apex (`innovators-global.com`, `www.innovators-global.com`):**
   - Serves public landing `/`, `/projects`, `/projects/[id]`, `/portfolio/[username]`, `/help`, `/privacy`, and `/auth/*`.
   - Protected workspace routes (e.g., `/dashboard`, `/your-issues`, `/chat`, `/settings`, `/projects/new`, `/projects/[id]/{board,list,cycles,modules,pages,analytics,settings}`) redirect authenticated users to `https://app.innovators-global.com...` and unauthenticated users to `https://innovators-global.com/auth/signin?next=...`.
3. **App Subdomain (`app.innovators-global.com`):**
   - Unauthenticated requests redirect cleanly to `https://innovators-global.com/auth/signin?next=...`.
   - Authenticated `/` or `/auth/signin` / `/auth/signup` redirect to `/dashboard`.
   - Public marketing pages (`/privacy`, `/help`, public `/projects`) redirect to `https://innovators-global.com`.
4. **Shared Session Cookie & Open-Redirect Guard (`lib/auth/domain.ts`):**
   - `COOKIE_DOMAIN = IS_PROD ? ".innovators-global.com" : undefined`
   - `sanitizeNext(raw)` blocks `//`, `/\`, and untrusted origins.

---

## 2. Role-Based Onboarding & Access Control

Users authenticate via Supabase Auth (Email/Password, Google OAuth, or LinkedIn OIDC) and complete role selection at `/auth/choose-role` and `/auth/complete-onboarding`:
1. **Founder (`FOUNDER`):** Workspace creation, project roadmaps, cycles, modules, chat, team invites, and founder portfolio.
2. **Student (`STUDENT`):** Assigned projects/issues, workspace chat, applications, and student portfolio.

---

## 3. Automated Verification Scripts
Committed under `scripts/`:
- `node scripts/test-phase2-routing.mjs`
- `node scripts/test-phase2-middleware-scoping.mjs`
- `node scripts/test-phase2-relative-redirects.mjs`
- `node scripts/test-phase2-workspace-isolation.mjs`
