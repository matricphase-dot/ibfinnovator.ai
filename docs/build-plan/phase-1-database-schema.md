# Phase 1: Database Schema & Supabase Migrations
> **Status:** ✅ **COMPLETED & VERIFIED** · Ponytail Strict: Minimal clean schema, 100% type-safe  
> **Results:** Workspaces, Projects, Cycles, Issues, Channels, and Messages migrated; RLS enforced; Realtime enabled; Types synchronized; `npm run db:check` passes.

---

## 1. Schema Specifications (`supabase/migrations/20261016000000_core_mvp_schema.sql`)

### 1.1 Profiles & Roles
- `public.profiles` extends `auth.users(id)` with `username`, `full_name`, `role`, `avatar_url`, `headline`, `bio`, `links`, `skills`, `startup_name`, `startup_stage`, `education`, `is_published`, and timestamps.

### 1.2 Workspaces & Membership
- `public.workspaces` (`id`, `name`, `slug`, `owner_id`, `created_at`, `updated_at`)
- `public.workspace_members` (`id`, `workspace_id`, `user_id`, `role` in `owner | admin | member`, `joined_at`, unique `(workspace_id, user_id)`)

### 1.3 Projects & Cycles (Sprints)
- `public.projects` linked to `workspace_id` with unique `(workspace_id, identifier)` (e.g., `INN`)
- `public.cycles` (`id`, `project_id`, `name`, `start_date`, `end_date`, `status` in `planned | active | completed`)

### 1.4 Issues / Tasks (Plane Open-Source Pattern)
- `public.issues` (`id`, `project_id`, `cycle_id`, `module_id`, `parent_issue_id`, `sequence_id`, `title`, `description`, `priority`, `state`, `assignee_id`, `created_by`, `estimate_points`, `due_date`)
- Transaction-safe `set_issue_sequence_id()` trigger using `pg_advisory_xact_lock(hashtext(NEW.project_id::text))` (hardened in `20261022000000_phase_1_security_root_fix.sql`).

### 1.5 Real-time Chat: Channels & Messages (Mattermost Pattern)
- `public.channels` (`id`, `workspace_id`, `name`, `description`, `is_private`, `created_by`, unique `(workspace_id, name)`)
- `public.channel_members` (`channel_id`, `user_id`)
- `public.messages` (`id`, `channel_id`, `sender_id`, `parent_id`, `room_type`, `content`, `attachments`)

---

## 2. Row Level Security (RLS) Rules
- RLS enabled across all 35 tables in `supabase/PRODUCTION_SETUP_ROOT.sql`.
- Workspace, project, issue, page, module, label, channel, and message policies enforce `is_workspace_member()` and `can_access_channel()` (non-recursive `SECURITY DEFINER` helpers).
- Public portfolio reads: `SELECT` on `profiles` column grants allow `anon` access to public fields when `is_published = true`.
- Profile mutations: restricted strictly to `auth.uid() = id`.

---

## 3. Migration Files & Verification
1. Core MVP migration: `supabase/migrations/20261016000000_core_mvp_schema.sql`
2. Plane engine extension: `supabase/migrations/20261021000000_ibf_plane_engine_phase1.sql`
3. Security root fix: `supabase/migrations/20261022000000_phase_1_security_root_fix.sql`
4. Generated TypeScript definitions: [`types/database.types.ts`](../../types/database.types.ts) and [`lib/supabase/database.types.ts`](../../lib/supabase/database.types.ts)
5. Contract check:
```bash
npm run db:check
```
