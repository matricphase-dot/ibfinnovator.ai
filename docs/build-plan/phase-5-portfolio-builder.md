# Phase 5: Link-in-Bio & Public Portfolio Builder
> **Status:** ✅ **COMPLETED IN CODEBASE** · Ponytail Strict: Clean SSR/ISR + Edge CDN Cache  
> **Target:** Fast public profile pages (`/@username`) with Cloudflare edge caching, tailored for Founders vs. Students.

---

## 1. Public Portfolio Architecture (Implemented)
- **URL Route:** `https://innovators-global.com/@username`
- **Middleware Rewrite:** [`middleware.ts`](../../middleware.ts) rewrites `/@<username>` to `/portfolio/<username>` before static-asset checks (so usernames containing dots work cleanly).
- **Server Component & ISR:** [`app/portfolio/[username]/page.tsx`](../../app/portfolio/[username]/page.tsx) sets `export const revalidate = 3600;` (1-hour ISR), respects `is_published`, validates `links` via `isSafeHttpsUrl()`, generates OpenGraph/Twitter metadata, and renders Founder vs. Student badges.

---

## 2. Profile Customization Engine (`app/profile/edit/page.tsx`)
- **Live Builder Route:** [`app/profile/edit/page.tsx`](../../app/profile/edit/page.tsx) (linked from `ProfileView` and `IbfUserMenu`) provides:
  - Live side-by-side preview card for `/@username`
  - Reorderable `links` stack (Add, Move Up/Down, Remove with HTTPS validation)
  - Role-specific Founder (`startup_name`, `startup_stage`) and Student (`education`, `skills`) blocks
  - `is_published` visibility toggle and instant link copy

---

## 3. Instant Cache Invalidation (Cloudflare Purge API)
Implemented in [`app/api/profile/route.ts`](../../app/api/profile/route.ts): when `PATCH /api/profile` updates a user profile and `CLOUDFLARE_ZONE_ID` + `CLOUDFLARE_API_TOKEN` are set, it calls Cloudflare's `/purge_cache` API for `https://innovators-global.com/@${username}` so edge-cached portfolios invalidate immediately.
