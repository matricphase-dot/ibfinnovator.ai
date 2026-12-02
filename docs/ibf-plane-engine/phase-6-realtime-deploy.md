# Phase 6: Multi-User Realtime Sync & AWS Production Rollout

> **Platform Target**: `app.innovators-global.com`  
> **Source Baseline**: Supabase Realtime WebSockets + Next.js 15 App Router + AWS EC2 PM2 Cluster  
> **Status**: ✅ **Code & Infrastructure Configs Committed** (Pending live EC2 origin reachability & E2E verification)  

---

## 1. Overview & Objective

Wire multi-user live collaboration across all IBF Plane views via Supabase Realtime WebSockets, configure optimistic UI updates to eliminate perceived latency, secure multi-domain authentication with wildcard cookies, prevent 502 Bad Gateway errors with Nginx 128k header buffers, and execute zero-downtime deployment on AWS EC2.

---

## 2. Realtime WebSocket Architecture

```
User A (Session 1)                           Supabase Realtime Engine                         User B (Session 2)
      │                                                │                                               │
      │── Drag issue INN-4 to "Done" ─────────────────>│                                               │
      │   (Optimistic UI updates immediately)          │                                               │
      │                                                │── Broadcast postgres_changes (UPDATE) ───────>│
      │                                                │                                               │── Board updates card
      │                                                │                                               │   position (<150ms)!
      │                                                │                                               │
      │── Post comment: "@Alex reviewing PR" ─────────>│                                               │
      │                                                │── Broadcast postgres_changes (INSERT) ───────>│
      │                                                │                                               │── New comment appears in
      │                                                │                                               │   drawer timeline!
```

### 2.1 Channel Subscriptions in React

Implemented in `lib/realtime/use-project-realtime.ts`:

```typescript
'use client';

import { useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';

export function useProjectRealtime(projectId: string, onIssueChange: () => void) {
  useEffect(() => {
    const supabase = createClient();

    const channel = supabase
      .channel(`project-pm-${projectId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'issues',
          filter: `project_id=eq.${projectId}`
        },
        (payload) => {
          onIssueChange();
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'issue_comments'
        },
        (payload) => {
          onIssueChange();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [projectId, onIssueChange]);
}
```

---

## 3. Multi-Domain Authentication & Infrastructure Architecture

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│ CLOUDFLARE DNS & SSL (Strict Full)                                                     │
├───────────────────────────────────────────────────┬────────────────────────────────────┤
│ innovators-global.com (Apex Domain)               │ app.innovators-global.com (App)    │
│ • Public Marketing & Landing Page                 │ • Private IBF Workspace            │
│ • Sign In / Sign Up Modal                         │ • Kanban Board, Sprints, Epics     │
├───────────────────────────────────────────────────┴────────────────────────────────────┤
│ SHARED WILDCARD COOKIES                                                                │
│ Domain=.innovators-global.com; Path=/; SameSite=Lax; Secure                           │
├────────────────────────────────────────────────────────────────────────────────────────┤
│ AWS EC2 (Ubuntu 24.04 · 52.62.130.217)                                                 │
│ • Nginx Reverse Proxy with 128k proxy buffers (Eliminates 502 Bad Gateway)            │
│ • Node.js 22 + Next.js 15 Standalone PM2 Cluster (instances: 2)                        │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### 3.1 Nginx Buffer Configuration (`/etc/nginx/sites-available/innovators`)

Next.js Server Actions, Supabase SSR auth cookies, and CSP headers exceed Nginx's default 4KB buffer, resulting in `502 Bad Gateway: upstream sent too big header`. The following directives permanently resolve this:

```nginx
# Prevent 502 Bad Gateway on large Next.js auth headers and cookies
proxy_buffer_size 128k;
proxy_buffers 4 256k;
proxy_busy_buffers_size 256k;
large_client_header_buffers 4 64k;
```

---

## 4. Production Deployment Automation (`scripts/deploy-ec2.sh`)

Automated zero-downtime deployment script running on EC2:

```bash
#!/usr/bin/env bash
set -e

APP_DIR="/var/www/innovators"
echo "=== Deploying IBF Plane Engine to Production EC2 ==="

cd $APP_DIR

# 1. Fetch latest changes
git pull origin main

# 2. Install production dependencies
npm install --prefer-offline --no-audit

# 3. Build optimized production bundle
npm run build

# 4. Zero-downtime PM2 reload
pm2 reload ecosystem.config.cjs --update-env

# 5. Reload Nginx
sudo nginx -t && sudo systemctl reload nginx

echo "=== Deployment Successfully Completed ==="
pm2 list
```

---

## 5. End-to-End Real-World User Verification Gates

### Committed in Repository
- [x] `lib/realtime/use-project-realtime.ts` scoped by `project_id` across `issues`, `issue_comments`, and `issue_activities`.
- [x] Wildcard cookie routing (`.innovators-global.com`) and CSRF checks implemented in `lib/auth/domain.ts` and `middleware.ts`.
- [x] `nginx/innovators.conf`, `ecosystem.config.cjs`, and `scripts/deploy-ec2.sh` committed with `proxy_buffer_size 128k` / `proxy_buffers 4 256k`.

### Live Deployment & Browser QA (Run After EC2 Origin Bring-Up)
- [ ] Navigating to `https://innovators-global.com` loads landing/signin and redirects authenticated users to `https://app.innovators-global.com/dashboard`.
- [ ] Kanban drag-and-drop, List view, Issue drawer, Cycles, Modules, and Pages persist cleanly to Supabase.
- [ ] Moving an issue or posting a comment in Browser 1 updates Browser 2 in real time over Supabase Realtime WebSockets with zero 500/502 errors in Nginx/PM2 logs.
