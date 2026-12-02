# Innovators.ai — Production Build Plan: Master Plan
> **Standard:** Production-Ready · Ponytail Strict (Zero AI-Slop, Zero Bloat, Minimum Necessary Diffs)  
> **Target Infrastructure:** AWS EC2 (`c7i-flex.large`) + Local/Upstash Redis + Nginx + PM2 + Supabase PostgreSQL & Auth + Cloudflare Edge CDN

---

## 1. Executive Summary & Architecture Blueprint

The legacy multi-market platform has been refactored into a lean Startup Operating System:
1. **Founder & Student Project Management (`components/ibf/`):** Workspaces, Projects, Issues, Sprints/Cycles, Modules, Kanban/List views, Side-Peek Drawer, Pages (Docs), and `Cmd+K` Command Palette.
2. **Real-time Team Chat (`components/chat/`):** Workspaces, Public/Private Channels, Direct Messages, Threads, Emoji Reactions, and Supabase Realtime WebSockets.
3. **Public Bio/Portfolio Site (`app/portfolio/[username]/`):** `/@username` public link-in-bio rewritten by `middleware.ts` (ready for Cloudflare Edge CDN 1-hour cache).
4. **AI Assistant Integration (Planned — Phase 6):** Inception Labs Mercury 2.5 OpenAI-compatible function calling for natural-language PM commands.
5. **Production Infrastructure:** AWS EC2 `c7i-flex.large` + Nginx (`nginx/innovators.conf`) + PM2 Cluster (`ecosystem.config.cjs`) + Cloudflare DNS/SSL.

### Key Domain Routing Architecture
- `app.innovators-global.com` -> Authenticated workspace app (`/dashboard`, `/your-issues`, `/projects/[id]/*`, `/chat/*`, `/settings`).
- `innovators-global.com` -> Public landing page, `/projects`, `/projects/[id]`, `/@username` public portfolios, `/help`, `/privacy`, and `/auth/*`.

---

## 2. Phase Breakdown Directory

| Phase | Phase Plan Document | Status | Primary Tech / Tables |
|---|---|---|---|
| **Phase 0** | [`phase-0-cleanup.md`](./phase-0-cleanup.md) | ✅ **Complete** | Removed marketplace, mentorship, legacy APIs, dead UI, and dead packages |
| **Phase 1** | [`phase-1-database-schema.md`](./phase-1-database-schema.md) | ✅ **Complete** (Migrated & Verified) | Workspaces, projects, cycles, issues, channels, messages + RLS & `npm run db:check` |
| **Phase 2** | [`phase-2-subdomain-auth.md`](./phase-2-subdomain-auth.md) | ✅ **Complete** | Subdomain routing (`middleware.ts`, `lib/auth/domain.ts`), `/@username` rewrite, role onboarding |
| **Phase 3** | [`phase-3-project-management.md`](./phase-3-project-management.md) | ✅ **Complete** (Light SaaS Theme) | Kanban Board, List View, Cycles, Modules, Pages, Issue Drawer, REST APIs |
| **Phase 4** | [`phase-4-realtime-chat.md`](./phase-4-realtime-chat.md) | ✅ **Complete** (Pending Live E2E) | Channels, DMs, Thread Drawer, `#ISSUE-ID` unfurling, message-to-issue, `/api/chat/search`, Realtime WS |
| **Phase 5** | [`phase-5-portfolio-builder.md`](./phase-5-portfolio-builder.md) | ✅ **Complete** (Pending Live CF Purge QA) | `/@username` SSR/ISR (`revalidate = 3600`), `/profile/edit` live builder, `PATCH /api/profile`, Cloudflare Purge API |
| **Phase 6** | [`phase-6-mercury-ai-pm.md`](./phase-6-mercury-ai-pm.md) | ✅ **Complete** | `lib/ai/mercury.ts`, `/api/ai/pm`, `MercuryAssistantDrawer` in project workspace (`MERCURY_API_KEY` + local fallback) |
| **Phase 7** | [`phase-7-production-deploy.md`](./phase-7-production-deploy.md) | 🟡 **Configured** (Pending EC2/Origin Bring-Up) | `scripts/deploy-ec2.sh`, `nginx/innovators.conf`, `ecosystem.config.cjs` committed; EC2 origin currently unreachable |
| **Root Fix** | [`production-root-fix-plan.md`](./production-root-fix-plan.md) | ✅ **Implemented** (`20261022*` migrations) | Security RLS hardening, tenant isolation, middleware scoping, chat deduplication, editor stability |

---

## 3. Strict Execution Principles (Ponytail Rules)
1. **Deletion beats addition:** Remove obsolete legacy files and imports so the TypeScript compiler surface stays clean.
2. **Re-use existing stack:** Use `@supabase/ssr`, Tailwind/CSS variables, `lucide-react`, and `zod`. Zero unnecessary utility libraries.
3. **No placeholders or mock data in production paths:** Bind every component to real Supabase tables or explicit empty states.
4. **Validation at boundaries:** Zod schemas for all API payloads; strict Supabase Row Level Security (RLS) on every table.
5. **Self-check before finishing each phase:** Run `npm run db:check`, `npm run typecheck`, and `npm run build`.
