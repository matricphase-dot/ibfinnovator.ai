# Phase 6: Inception Labs Mercury 2.5 AI PM Assistant
> **Status:** ✅ **COMPLETED IN CODEBASE** · Ponytail Strict: Zero extra dependencies, OpenAI-compatible function calling  
> **Target:** Inception Labs Mercury 2.5 integration for natural-language project management inside `app.innovators-global.com`.

---

## 1. Mercury 2.5 Client (`lib/ai/mercury.ts`)
Implemented in [`lib/ai/mercury.ts`](../../lib/ai/mercury.ts):
- Calls `https://api.inceptionlabs.ai/v1/chat/completions` using `MERCURY_API_KEY` (configurable via `MERCURY_BASE_URL` and `MERCURY_MODEL`).
- Declares OpenAI-compatible function-calling tools for PM execution, with a deterministic local intent parser fallback when `MERCURY_API_KEY` is not configured.

---

## 2. Backend Execution Route (`app/api/ai/pm/route.ts`)
Implemented in [`app/api/ai/pm/route.ts`](../../app/api/ai/pm/route.ts):
- Protected by `requireUser()` and `checkRateLimitAsync()` (20 req/min per user).
- Executes structured PM actions directly against Supabase:
  - `create_issue({ title, description, priority, state })`
  - `update_issue_state({ issue_id | sequence_id, state })`
  - `summarize_cycle({ cycle_id })`
  - `suggest_next_sprint_tasks({ project_id })`

---

## 3. UI Assistant Interface (`components/ibf/ai/mercury-assistant-drawer.tsx`)
- Wired into [`components/pm/pm-workspace.tsx`](../../components/pm/pm-workspace.tsx) via the **Mercury AI** button in both embedded and standalone project toolbars.
- Provides quick-prompt chips, natural-language chat input, mode badge (`Mercury 2.5` vs `Built-in PM parser`), and automatic project issue/cycle refresh on mutations.
