# Design — IBF (Innovator Bridge Foundry)

A locked design system for the IBF Platform. Every page redesign reads this file before emitting code. Do not regenerate per page — extend or amend this file when the system needs to grow.

/* Hallmark · genre: editorial · macrostructure: long-document · design-system: design.md · designed-as-app */

---

## Dual-Surface Architecture

IBF maintains two intentional design surfaces defined together in [`app/globals.css`](./app/globals.css):

1. **Editorial Paper Surface** — Public marketing pages (`/`, `/projects`, `/privacy`), auth flows (`/auth/*`), and long-form reading surfaces.
2. **IBF Plane Workspace Light Surface** — Authenticated application shell (`/dashboard`, `/projects/[id]/{board,list,cycles,modules,pages,settings}`, `/your-issues`, `/chat`, `/settings`). Updated in commit `98a5a27` from the earlier dark canvas (`#080c14`) to a bright, high-contrast light SaaS palette.

---

## 1. Editorial Paper Tokens (Marketing & Auth)

### Genre & Macrostructures
- **Genre:** Editorial (Warm Literary / Foundry / Craft Aesthetic)
- **Marketing pages:** Long Document with Narrative Specimen.
- **Auth pages:** Focused Editorial Card + minimal single-column frame.

### Theme Tokens (`app/globals.css`)
- `--base`:          `#F5F1EA` (warm paper cream)
- `--surface`:       `#EBE5DA` (tinted warm paper surface)
- `--hairline`:      `#E0D8C8` (warm rule hairline)
- `--ink`:           `#1A1816` (deep carbon black ink)
- `--muted`:         `#6B655B` (warm secondary slate ink)
- `--accent`:        `#C4553B` (terracotta ember)
- `--accent-hover`:  `#A8442E` (deep terracotta)
- `--deep`:          `#3D5A4C` (forest evergreen)
- `--color-focus`:   `#C4553B` (terracotta 2px focus ring)

### Typography
- **Display font:** `Fraunces`, Georgia, serif (`opsz` 9..144, weight 500, `letter-spacing: -0.02em`, `font-feature-settings: 'ss01'`)
- **Body font:** `Inter`, `-apple-system`, `BlinkMacSystemFont`, sans-serif (weights 400, 500, 600, `line-height: 1.6`)
- **Monospace Eyebrow:** `IBM Plex Mono`, monospace (weight 500, `letter-spacing: 0.16em`, uppercase, `11px`)

### Spacing, Geometry & States
- **Radius:** Unified `--radius: 2px` crisp architectural border-radius throughout editorial surfaces.
- **Rule width:** Exactly `1px` (`var(--hairline)`).
- **Focus ring:** `outline: 2px solid var(--accent); outline-offset: 1px;` (fields) / `2px` (buttons).
- **Viewport clipping:** `overflow-x: clip;` on `html` and `body`.
- **Primary CTA (`.btn-editorial`):** Solid terracotta fill (`var(--accent)`), cream text (`var(--base)`), `padding: 12px 22px`, `min-height: 44px`, `2px` radius, `:hover` deep terracotta, `:focus-visible` ring, `:active` `translateY(1px)`.
- **Secondary CTA (`.btn-ghost`):** Hairline border (`1px solid var(--ink)`), transparent fill, ink text, `:hover` inverts to ink fill and base text.

---

## 2. IBF Plane Workspace Tokens (Light Precision SaaS)

Defined in [`app/globals.css`](./app/globals.css) for `components/ibf/` and `components/chat/`:

- `--ibf-canvas` / `--plane-canvas`: `#f8fafc` (clean light slate background)
- `--ibf-sidebar` / `--plane-sidebar`: `#ffffff` (crisp white sidebar)
- `--ibf-topbar` / `--plane-topbar`: `#ffffff` (crisp white topbar)
- `--ibf-surface` / `--plane-surface-1`: `#ffffff` (cards, dropdowns, panels)
- `--plane-surface-2`: `#f8fafc` (card base, active list row, side drawer)
- `--ibf-surface-hover` / `--plane-surface-hover`: `#f1f5f9`
- `--ibf-surface-active` / `--plane-surface-active`: `#e2e8f0`
- `--ibf-border-subtle` / `--plane-border-subtle`: `#e2e8f0`
- `--ibf-border-medium` / `--plane-border-medium`: `#cbd5e1`
- `--plane-border-strong`: `#94a3b8`
- `--ibf-brand` / `--plane-accent`: `#0891b2` (accessible cyan-600 accent on light surfaces)
- `--ibf-brand-dim` / `--plane-accent-dim`: `rgba(8, 145, 178, 0.08)`
- `--ibf-text-primary`: `#0f172a` (`slate-900`)
- `--ibf-text-secondary`: `#475569` (`slate-600`)
- `--ibf-text-muted`: `#94a3b8` (`slate-400`)

### Workspace Semantic & Radius Tokens
- **States:** Backlog `#64748b`, To Do `#475569`, In Progress `#d97706`, Done `#059669`, Canceled `#dc2626`.
- **Priorities:** Urgent `#dc2626`, High `#ea580c`, Medium `#ca8a04`, Low `#2563eb`, None `#64748b`.
- **Workspace Radii:** `--plane-radius-sm: 4px`, `--plane-radius-md: 8px`, `--plane-radius-lg: 12px`, `--plane-radius-xl: 16px`.

---

## What All Pages Must Share
1. No disconnected neon-on-black theme mismatches inside editorial or workspace light flows.
2. High-contrast typography adhering strictly to WCAG AA (`4.5:1` for body, `3:1` for display).
3. No placeholder "coming soon" boxes in production paths; real data or explicit empty states only.
4. Consistent token usage from `app/globals.css` rather than ad-hoc hardcoded colors.
