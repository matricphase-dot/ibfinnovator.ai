# Phase 2: Authentic IBF Workspace Shell (Plane Navigation Clone)

> **Platform Target**: `app.innovators-global.com`  
> **Source Baseline**: `makeplane/plane` (`packages/ui/src/sidebar`, `packages/ui/src/breadcrumbs`, `apps/web/core/components/workspace`)  
> **Status**: ✅ **Implemented in Codebase** (Light SaaS Theme applied in `app/globals.css`; pending live E2E QA)  

---

## 1. Overview & Objective

Replace the legacy, fragmented navigation with Plane.so's authentic **Workspace Navigation Architecture**. Provide seamless workspace-level and project-level navigation, collapsible project trees with live issue badges, dynamic breadcrumbs, keyboard shortcuts (`Cmd+K`, `C`), and responsive mobile drawers.

---

## 2. Visual Layout Architecture

```
┌───────────────────────────────────────────────────────────────────────────────────────────────────┐
│ [IBF Logo] IBF Foundry ▼  │  Breadcrumbs: Foundry > Innovator (INN) > Issues    [🔍 Cmd+K] [+ Issue] │
├───────────────────────────┼───────────────────────────────────────────────────────────────────────┤
│ GLOBAL VIEWS              │ View Tabs: [⊞ Board] [≡ List] [⟳ Cycles (2)] [⊡ Modules (4)] [📄 Docs]│
│ ⌂ Home / Overview         ├───────────────────────────────────────────────────────────────────────┤
│ ⚑ Your Issues             │ MAIN WORKSPACE CANVAS (Dark Precision: #080c14)                       │
│ 🔔 Notifications          │                                                                       │
│                           │                                                                       │
│ PROJECTS                  │                                                                       │
│ ▼ ✦ Innovator Engine (INN)│                                                                       │
│   ├── ⊞ Issues (18)       │                                                                       │
│   ├── ⟳ Cycles (2 active) │                                                                       │
│   ├── ⊡ Modules (4)       │                                                                       │
│   ├── 📄 Pages (7)        │                                                                       │
│   ├── 📊 Analytics        │                                                                       │
│   └── ⚙ Settings          │                                                                       │
│ ▶ ✦ Mobile App (MOB)      │                                                                       │
│ ▶ ✦ AI Copilot (COP)      │                                                                       │
│ ＋ Create New Project     │                                                                       │
├───────────────────────────┤                                                                       │
│ [JP] Jatin Patel ▼        │                                                                       │
└───────────────────────────┴───────────────────────────────────────────────────────────────────────┘
```

---

## 3. Component Architecture & File Tree

All shell components are encapsulated under `components/ibf/layout/`:

```
components/ibf/layout/
├── ibf-sidebar.tsx                 # Core multi-level workspace navigation
├── ibf-topbar.tsx                  # Breadcrumbs, view switcher tabs, Cmd+K trigger
├── ibf-project-tree.tsx            # Recursive collapsible project hierarchy with badges
├── ibf-workspace-switcher.tsx      # Popover dropdown to switch or create workspaces
├── ibf-user-menu.tsx               # Profile avatar, status indicator, logout popover
└── ibf-mobile-drawer.tsx           # Off-canvas sliding drawer for mobile & tablet
```

---

## 4. Component Technical Specifications

### 4.1 Workspace Sidebar (`components/ibf/layout/ibf-sidebar.tsx`)

#### State & Props:
```typescript
interface IbfSidebarProps {
  currentWorkspace: {
    id: string;
    name: string;
    slug: string;
    logo_url?: string;
  };
  projects: Array<{
    id: string;
    name: string;
    identifier: string;
    emoji?: string;
    issue_count: number;
    active_cycle_count: number;
  }>;
  activeProjectId?: string;
  activeSection?: 'issues' | 'cycles' | 'modules' | 'pages' | 'analytics' | 'settings';
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}
```

#### Behavior & Interactions:
1. **Workspace Header**:
   - Displays workspace name with IBF monogram icon.
   - Click opens `<IbfWorkspaceSwitcher />` listing user's workspaces and `+ Create New Workspace`.
2. **Global Navigation Links**:
   - `Home / Overview` (`/dashboard`): Cross-project activity and summary metrics.
   - `Your Issues` (`/your-issues`): Issues assigned to the current user across all projects.
   - `Notifications` (`/notifications`): Unread mentions and status updates.
3. **Collapsible Project Tree**:
   - Each project renders with its icon/identifier (e.g. `INN`).
   - Clicking the caret toggles expansion of child routes (`Issues`, `Cycles`, `Modules`, `Pages`, `Settings`).
   - Hovering a project reveals a quick `+` button that opens the issue creator pre-set to that project.
4. **Create Project Button**:
   - Direct button in sidebar to launch project creation modal.
5. **User Profile Footer**:
   - Displays user avatar, name, and green online indicator.
   - Popover contains: Account Settings, Theme Switcher, Workspace Invite, and Log Out.

---

### 4.2 Workspace Topbar (`components/ibf/layout/ibf-topbar.tsx`)

#### State & Props:
```typescript
interface IbfTopbarProps {
  workspaceName: string;
  projectName?: string;
  projectIdentifier?: string;
  activeView: 'board' | 'list' | 'cycles' | 'modules' | 'pages' | 'settings';
  onViewChange: (view: 'board' | 'list' | 'cycles' | 'modules' | 'pages' | 'settings') => void;
  onOpenCommandPalette: () => void;
  onOpenCreateIssue: () => void;
  counts?: {
    issues: number;
    cycles: number;
    modules: number;
    pages: number;
  };
}
```

#### Key Capabilities:
1. **Dynamic Breadcrumbs**:
   - `Workspace` > `Project (Identifier)` > `Active View`.
   - Clickable breadcrumbs allow navigating back up the hierarchy.
2. **Universal Search Trigger (`Cmd+K`)**:
   - Centered input mockup displaying `Search or jump to...` with `⌘K` keyboard badge.
   - Clicking opens the full `<CommandPalette />`.
3. **Project View Navigation Tabs**:
   - Horizontal tab bar directly under breadcrumbs:
     - `⊞ Board` (Kanban drag-and-drop)
     - `≡ List` (Linear-style high-density table)
     - `⟳ Cycles` (Active sprint countdown & burndown)
     - `⊡ Modules` (Feature epics & milestones)
     - `📄 Pages` (Collaborative PRDs & notes)
     - `⚙ Settings` (Project members & labels)
   - Active tab highlighted with `#00f5d4` bottom border and cyan text.
4. **Primary Quick Action (`+ New Issue`)**:
   - High-contrast button in top-right corner.
   - Keyboard listener binds global key `C` to trigger this modal from anywhere.

---

## 5. CSS Design System & Token Integration

Defined in [`app/globals.css`](../../app/globals.css) (updated to the Light SaaS Precision palette in commit `98a5a27`):

```css
/* IBF Plane Workspace Theme Tokens (Light & Bright Modern SaaS) */
:root {
  --ibf-canvas: #f8fafc;
  --ibf-sidebar: #ffffff;
  --ibf-topbar: #ffffff;
  --ibf-surface: #ffffff;
  --ibf-surface-hover: #f1f5f9;
  --ibf-surface-active: #e2e8f0;

  --ibf-border-subtle: #e2e8f0;
  --ibf-border-medium: #cbd5e1;

  --ibf-brand: #0891b2;
  --ibf-brand-dim: rgba(8, 145, 178, 0.08);

  --ibf-text-primary: #0f172a;
  --ibf-text-secondary: #475569;
  --ibf-text-muted: #94a3b8;
}
```

---

## 6. Migration from Legacy `Sidebar.tsx` to `IbfSidebar`

1. `components/AppShell.tsx` and `app/dashboard/layout.tsx` wrap workspace routes with `IbfWorkspaceShell` (`components/ibf/layout/ibf-workspace-shell.tsx`), `IbfSidebar`, `IbfTopbar`, and `WorkspaceProvider`.

---

## 7. Verification Checklist

### Implemented in Codebase
- [x] `components/ibf/layout/` implemented (`ibf-sidebar.tsx`, `ibf-topbar.tsx`, `ibf-workspace-shell.tsx`, `ibf-project-tree.tsx`, `ibf-workspace-switcher.tsx`, `ibf-user-menu.tsx`, `ibf-mobile-drawer.tsx`, `ibf-command-palette.tsx`, `ibf-create-project-modal.tsx`, `ibf-create-workspace-modal.tsx`, `workspace-context.tsx`).
- [x] Light SaaS theme tokens committed in `app/globals.css`.

### Live Browser QA
- [ ] Workspace sidebar renders cleanly on desktop (260px) and mobile drawer (`<1024px`).
- [ ] Clicking any project expands child links (`Issues`, `Cycles`, `Modules`, `Pages`) and switches views without full-page reloads.
- [ ] Pressing `Cmd+K` / `Ctrl+K` opens the command palette and `C` opens the issue creation modal.
