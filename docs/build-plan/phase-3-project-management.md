# Phase 3: Project Management Engine (IBF Plane Workspace)

> **Status:** ✅ **COMPLETED IN CODEBASE** · **Platform Target:** `app.innovators-global.com`  
> **Source Baseline:** [makeplane/plane](https://github.com/makeplane/plane) (`apps/web` & `packages/ui`)  
> **Brand Name:** **IBF** (Innovator Bridge Foundry)  
> **Architecture:** Next.js 15 App Router + Supabase PostgreSQL + Realtime WebSockets  
> **Full Phase Documentation:** See [`docs/ibf-plane-engine/README.md`](../ibf-plane-engine/README.md)

---

## 1. Executive Summary & Architecture

The IBF Project Management Engine delivers a Plane-inspired project management workspace built natively on Next.js 15 App Router and Supabase PostgreSQL.

> **Theme Note:** Commit `98a5a27` transitioned the workspace UI from the initial dark canvas (`#080c14`) to the **Modern Light SaaS Theme** (`--ibf-canvas: #f8fafc`, `--ibf-surface: #ffffff`, `--ibf-brand: #0891b2`) defined in [`app/globals.css`](../../app/globals.css).

---

## 2. Complete 7-Phase Specification Directory

| Phase | Blueprint Specification | Scope & Deliverables |
| :--- | :--- | :--- |
| **Phase 1** | [Phase 1: Database Schema & Migrations](../ibf-plane-engine/phase-1-database-schema.md) | `labels`, `modules`, `issue_comments`, `issue_activities`, `pages`, `parent_issue_id`, audit triggers, Realtime |
| **Phase 2** | [Phase 2: Authentic Workspace Shell](../ibf-plane-engine/phase-2-workspace-shell.md) | Workspace Sidebar, Project Tree, Topbar breadcrumbs, view switchers, user profile footer |
| **Phase 3** | [Phase 3: The Complete Issue Experience](../ibf-plane-engine/phase-3-issue-experience.md) | 5-lane Kanban Board, high-density List View, 720px Side-Peek Issue Drawer |
| **Phase 4** | [Phase 4: Sprints & Epics Engine](../ibf-plane-engine/phase-4-cycles-modules.md) | Cycles countdown & progress, Backlog transfer tray, Feature Modules |
| **Phase 5** | [Phase 5: Collaborative Pages & Cmd+K](../ibf-plane-engine/phase-5-pages-docs.md) | Markdown documentation editor (PRDs & Notes) with auto-save, `Cmd+K` Command Palette |
| **Phase 6** | [Phase 6: Multi-User Realtime & Deploy](../ibf-plane-engine/phase-6-realtime-deploy.md) | Supabase Realtime WebSockets, Nginx 128k proxy buffers, EC2 PM2 cluster rollout |
| **Phase 7** | [Phase 7: Plane UI/UX Precision System](../ibf-plane-engine/phase-7-plane-ui-ux.md) | Core UI atoms (`components/ibf/ui/*`) and universal keyboard shortcuts |

---

## 3. Plane to IBF Component Mapping

| Feature / Component | Implemented IBF Path |
| :--- | :--- |
| Workspace Shell & Sidebar | `components/ibf/layout/ibf-workspace-shell.tsx`, `ibf-sidebar.tsx`, `ibf-topbar.tsx` |
| Kanban Board Engine | `components/ibf/board/kanban-board.tsx`, `kanban-column.tsx`, `issue-card.tsx` |
| Linear-grade List View | `components/ibf/list/list-view.tsx`, `list-group.tsx`, `list-row.tsx` |
| Side-Peek Issue Detail & Modal | `components/ibf/issues/issue-drawer.tsx`, `issue-modal.tsx`, `issue-subtasks.tsx`, `issue-comments.tsx`, `issue-activities.tsx` |
| Sprint & Cycles Engine | `components/ibf/cycles/cycles-view.tsx`, `active-cycle-card.tsx`, `cycle-modal.tsx`, `cycle-backlog-tray.tsx`, `cycle-complete-modal.tsx` |
| Feature Modules / Epics | `components/ibf/modules/modules-view.tsx`, `module-card.tsx`, `module-modal.tsx`, `module-detail-drawer.tsx` |
| IBF Pages (Docs/PRDs) | `components/ibf/pages/pages-view.tsx`, `page-editor.tsx`, `page-toolbar.tsx`, `page-row.tsx`, `page-issue-embed.tsx` |
| Global `Cmd+K` Palette | `components/ibf/layout/ibf-command-palette.tsx` (plus `components/ibf/command-palette.tsx`) |

---

## 4. UI Color Tokens (Current Light SaaS Theme in `app/globals.css`)

```css
:root {
  --ibf-canvas: #f8fafc;
  --ibf-sidebar: #ffffff;
  --ibf-topbar: #ffffff;
  --ibf-surface: #ffffff;
  --ibf-surface-hover: #f1f5f9;
  --ibf-border-subtle: #e2e8f0;
  --ibf-brand: #0891b2;
  --ibf-text-primary: #0f172a;
  --ibf-text-secondary: #475569;
  --ibf-text-muted: #94a3b8;
}
```

---

## 5. Verification

- Local workspace script: `node scripts/test-phase3-workspace.mjs`
- Realtime & state sync verified through `lib/realtime/use-project-realtime.ts` and `app/api/projects/[id]/*` + `app/api/issues/[issueId]/*`.
