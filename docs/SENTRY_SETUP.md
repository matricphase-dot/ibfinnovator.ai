# Sentry Error Tracking & Observability Guide

This document outlines the Sentry configuration for the IBF Platform Next.js application.

---

## 1. Project Overview & Architecture

- **SDK Package:** `@sentry/nextjs` (`^10.74.0`)
- **Framework Support:** Next.js 15 (App Router)

```
                       ┌────────────────────────────┐
                       │        Next.js App         │
                       └─────────────┬──────────────┘
                                     │
         ┌───────────────────────────┼───────────────────────────┐
         ▼                           ▼                           ▼
┌──────────────────┐       ┌──────────────────┐       ┌──────────────────┐
│  Client Runtime  │       │  Server Runtime  │       │   Edge Runtime   │
│  (Browser/DOM)   │       │ (Node.js API/SSR)│       │  (Middleware)    │
└────────┬─────────┘       └────────┬─────────┘       └────────┬─────────┘
         │                          │                          │
         ▼                          ▼                          ▼
instrumentation-client.ts   sentry.server.config.ts   sentry.edge.config.ts
sentry.client.config.ts     instrumentation.ts
         │                          │                          │
         └──────────────────────────┼──────────────────────────┘
                                    │
                                    ▼
                https://*.ingest.us.sentry.io (Sentry SaaS)
```

---

## 2. Configuration Files

| File | Purpose | Description |
|---|---|---|
| [`instrumentation.ts`](../instrumentation.ts) | Server/Edge hook | Dynamically imports `sentry.server.config` (`nodejs`) and `sentry.edge.config` (`edge`). Exports `onRequestError = Sentry.captureRequestError`. |
| [`instrumentation-client.ts`](../instrumentation-client.ts) | Client hook | Imports `./sentry.client.config` and exports `onRouterTransitionStart = Sentry.captureRouterTransitionStart`. |
| [`sentry.client.config.ts`](../sentry.client.config.ts) | Browser config | Initializes client Sentry with `tracesSampleRate` (`0.2` prod, `1.0` dev) guarded by `!Sentry.getClient()`. |
| [`sentry.server.config.ts`](../sentry.server.config.ts) | Server config | Initializes server Sentry with `tracesSampleRate` (`0.2` prod, `1.0` dev). |
| [`sentry.edge.config.ts`](../sentry.edge.config.ts) | Edge config | Initializes edge Sentry with `tracesSampleRate` (`0.05` prod, `1.0` dev). |
| [`next.config.ts`](../next.config.ts) | Build integration | Conditionally wraps config with `withSentryConfig` when `NEXT_PUBLIC_SENTRY_DSN` or `SENTRY_AUTH_TOKEN` is set, and configures CSP `connect-src` for Sentry ingestion. |
| [`app/global-error.tsx`](../app/global-error.tsx) | App error boundary | Fallback UI that catches unhandled React root render errors. |

---

## 3. Environment Variables

Configure these variables in `.env.local` on the EC2 host (and in CI/CD if building remotely):

| Variable | Environment | Required | Description |
|---|---|---|---|
| `NEXT_PUBLIC_SENTRY_DSN` | All | Recommended | Public DSN used by browser, server, and edge runtimes. |
| `SENTRY_AUTH_TOKEN` | Build | Optional | Enables source map uploads during `npm run build`. |
| `SENTRY_ORG` | Build | Optional | Sentry organization slug. |
| `SENTRY_PROJECT` | Build | Optional | Sentry project slug. |

> **Security Note:** `.env.sentry-build-plugin` is listed in `.gitignore`. Never commit `SENTRY_AUTH_TOKEN` to git. Also note that `sentry.*.config.ts` currently contains a fallback DSN string; in production, override via `NEXT_PUBLIC_SENTRY_DSN` / `SENTRY_DSN` or remove the hardcoded fallback if you wish to disable Sentry by unsetting env vars.

---

## 4. Production Sampling Strategy

Configured in `sentry.client.config.ts`, `sentry.server.config.ts`, and `sentry.edge.config.ts`:

```typescript
// Client & Server
tracesSampleRate: process.env.NODE_ENV === "production" ? 0.2 : 1.0

// Edge Middleware
tracesSampleRate: process.env.NODE_ENV === "production" ? 0.05 : 1.0
```

- **Server & Client Tracing:** 20% sampled in production to balance observability with overhead.
- **Edge Tracing:** 5% sampled in edge middleware to minimize fast-path redirect latency.

---

## 5. Security & Content Security Policy (CSP)

In [`next.config.ts`](../next.config.ts), CSP `connect-src` includes Sentry ingestion domains:

```
connect-src 'self' https://*.supabase.co wss://*.supabase.co https://*.ingest.sentry.io https://*.ingest.us.sentry.io https://*.sentry.io https://cloudflareinsights.com
```

- **Source Map Security:** `sourcemaps: { disable: !process.env.SENTRY_AUTH_TOKEN }` ensures source maps are only uploaded when authenticated.

---

## 6. Verification

1. `npm run typecheck`
2. `npm run build`
3. Trigger a controlled test event (`Sentry.captureMessage("Test Sentry verification", "info")`) and confirm receipt in your Sentry project Issues view.
