# IBF Production Readiness Checklist

> **Deployment Architecture:** AWS EC2 (`c7i-flex.large`) + Nginx + PM2 Cluster + Cloudflare DNS/SSL + Supabase (Pure Auth, PostgreSQL, Realtime, Storage).  
> **Note:** A passing local build is necessary but does not by itself make the production environment live and verified.

---

## 1. Repository & Build Verification (Checked Locally)

- [x] `npm run db:check` passes (`Schema contract check passed: SQL columns, RPCs, privileges, FKs, types, and TAP suites are synchronized.`)
- [x] Sentry client/server/edge instrumentation wired (`instrumentation.ts`, `instrumentation-client.ts`, `sentry.*.config.ts`, `next.config.ts`)
- [x] Source maps configured to upload only when `SENTRY_AUTH_TOKEN` is set (`disable: !process.env.SENTRY_AUTH_TOKEN`)
- [x] CSP, HSTS, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `COOP`, `CORP`, and API `no-store` headers configured in `next.config.ts`
- [x] Pure Supabase Auth enforced in `lib/env.ts` and `lib/supabase/*` (Clerk/Prisma removed)
- [x] Cross-subdomain auth routing (`innovators-global.com` vs `app.innovators-global.com`) and CSRF origin checks configured in `middleware.ts` and `lib/auth/domain.ts`
- [x] Automated routing & isolation test scripts committed under `scripts/test-phase*.mjs`
- [ ] Run `npm ci && npm run typecheck && npm run build` on target build host (`node_modules` installed)
- [ ] Run `npm run db:test` against a local Docker Supabase stack
- [ ] Run `npm audit --omit=dev --audit-level=high` and patch any vulnerable runtime dependencies

---

## 2. Database & Supabase (Live Environment)

- [ ] `supabase/PRODUCTION_SETUP_ROOT.sql` (or all migrations in `supabase/migrations/` through `20261022030000`) applied to production Supabase project
- [ ] `node scripts/verify-supabase.mjs` passes against production Supabase
- [ ] If default-privilege exposure is reported, `supabase/hotfix_default_privileges.sql` applied and re-verified
- [ ] Email, Google OAuth, and LinkedIn OIDC providers + redirect URLs (`https://innovators-global.com/auth/callback`, `https://app.innovators-global.com/auth/callback`) configured in Supabase Dashboard
- [ ] Supabase Realtime enabled for `issues`, `issue_comments`, `issue_activities`, `cycles`, `modules`, `messages`, and `channels`
- [ ] Two-user RLS isolation tests verified across workspaces, projects, issues, pages, channels, messages, and Storage buckets

---

## 3. Core Product Workflows (Live E2E Verification)

- [ ] User sign-up, role selection (`FOUNDER` / `STUDENT`), 5-step onboarding, sign-in, password reset, and sign-out across apex & `app.` subdomains
- [ ] Workspace auto-provisioning (`lib/workspace.ts`) creates isolated personal workspace with `#general` channel and never enrolls into another tenant
- [ ] Project management flows pass: Kanban drag-and-drop, List view, Issue drawer/subtasks/comments/activities, Cycles, Modules, Pages, and `Cmd+K` palette
- [ ] Real-time chat flows pass: public/private channels, threads, emoji reactions, direct messages, and WebSocket delivery
- [ ] Public `/@username` portfolio rewrite (`/portfolio/[username]`), `/projects` directory, `/sitemap.xml`, and `/robots.txt` return HTTP 200 on apex domain
- [ ] Meeting create, invite, RSVP, iCal export, and account deletion (`delete_own_account`) tested

---

## 4. Infrastructure, Domain & Operations (Vercel)

- [ ] **Domain & Origin Reachability:** Verify `innovators-global.com`, `www.innovators-global.com`, and `app.innovators-global.com` are attached to the Vercel project and respond with HTTP 200
- [ ] **Secrets & Env:** Vercel Production Environment Variables contain `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `RESEND_API_KEY`, `UPSTASH_REDIS_REST_*`, and `NEXT_PUBLIC_APP_URL=https://innovators-global.com`
- [ ] **Email Deliverability:** Resend sender domain (`innovators-global.com`), SPF, and DKIM verified; replace any remaining `ibfinnovator.ai` contact addresses (`app/help/page.tsx`, `app/api/meetings/[id]/ical/route.ts`) if `ibfinnovator.ai` is not registered
- [ ] **Rate Limiting:** Upstash Redis credentials verified (`node scripts/verify-upstash.mjs`) (`checkRateLimitAsync`)
- [ ] **Monitoring:** Verify `/api/health` returns `200` and Sentry receives test events

---

## 5. Cutover & Rollback by Subsystem

1. Verify `npm run db:check`, `npm run typecheck`, and `npm run build` pass before deploying.
2. Push to `main` (or run `vercel --prod`) and verify the Vercel deployment completes cleanly.
3. Verify `https://innovators-global.com/api/health`, `/projects`, and `https://app.innovators-global.com/dashboard` redirect behavior.
4. **Rollback:**
   - **Application:** Instant rollback to previous deployment in Vercel Dashboard (`Deployments -> Promote to Production`)
   - **Database / RLS:** Restore from Supabase automated point-in-time recovery backup
   - **Email:** Unset `RESEND_API_KEY` (dispatch safely becomes a no-op)
   - **Sentry:** Unset DSN/auth token (instrumentation becomes a no-op)
   - **PWA:** Increment service worker cache version so clients purge old caches
   - **Storage:** Disable uploads first; never delete buckets or objects during incident response
