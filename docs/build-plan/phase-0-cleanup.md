# Phase 0: Dead Code Elimination & Cleanup
> **Status:** ✅ **COMPLETED & VERIFIED** · Ponytail Strict: Deletion beats addition  
> **Results:** Legacy marketplace, mentorship, investor, and deal routes removed; clean compiler baseline established.

---

## 1. Objectives
- Delete all unused legacy routes, components, and API endpoints identified in the audit.
- Prune `package.json` of unneeded dependencies (`next-auth`, `bcryptjs`, `socket.io`, Stripe, etc.).
- Fix broken imports and ensure `npm run typecheck` and `npm run build` pass cleanly.

---

## 2. Legacy Files & Directories Removed

### 2.1 Route Groups Removed (`app/`)
- `app/(marketplace)`, `app/marketplace`, `app/mentorship`, `app/mentors`, `app/investors`, `app/deals`, `app/talent`
- Legacy API routes: `app/api/marketplace`, `app/api/mentors`, `app/api/investors`, `app/api/deals`

### 2.2 Components Removed (`components/`)
- `components/marketplace`, `components/mentorship`, `components/investors`, `components/deals`

### 2.3 Remaining Compatibility Shims
- `components/pm/issue-card.tsx` and `components/pm/issue-modal.tsx` remain as lightweight re-export shims pointing to `@/components/ibf/board/issue-card` and `@/components/ibf/issues/issue-modal`.

---

## 3. Dependency Pruning in `package.json`
Pruned legacy dependencies (Clerk, Prisma, `next-auth`, `bcryptjs`, `socket.io`) leaving a minimal Next.js 15 + React 19 + Supabase SSR + Sentry + Resend + Zod stack.

---

## 4. Verification & Gate Checks
```bash
npm run db:check
npm run typecheck
npm run build
```
**Gate Rule:** Phase 0 is complete when `npm run build` succeeds without unresolved imports or broken references.
