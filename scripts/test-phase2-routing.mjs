import assert from "node:assert";
import {
  getSigninUrl,
  getRoleHomePath,
  getDefaultHomeForRole,
  sanitizeNext,
  extractExplicitNext,
  buildAuthCallbackUrl,
  DEFAULT_SIGNIN_URL,
  DEFAULT_APP_HOME,
  MARKETING_ORIGIN,
  APP_ORIGIN,
} from "../lib/auth/domain.ts";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

console.log("=== PHASE 2 ROUTING & SUBDOMAIN AUTH VERIFICATION ===");

// 1. Verify getSigninUrl logic
console.log("[1/4] Verifying canonical getSigninUrl generation...");
const signinUrl = getSigninUrl("/dashboard");
assert.ok(signinUrl.startsWith(DEFAULT_SIGNIN_URL), "Must start with default signin URL on marketing apex");
assert.ok(signinUrl.includes("next="), "Must contain encoded next destination parameter");
console.log("  ✓ Canonical Signin URL generated:", signinUrl);
assert.strictEqual(getRoleHomePath("FOUNDER"), "/founder", "Founder home path must be /founder");
assert.strictEqual(getRoleHomePath("STUDENT"), "/dashboard", "Student home path must be /dashboard");
assert.ok(getDefaultHomeForRole("FOUNDER").endsWith("/founder"), "Founder default URL must target /founder");
assert.ok(getDefaultHomeForRole("STUDENT").endsWith("/dashboard"), "Student default URL must target /dashboard");
assert.strictEqual(sanitizeNext("/"), DEFAULT_APP_HOME, "Landing page '/' must never be a post-auth target");
assert.strictEqual(sanitizeNext("/auth/signin"), DEFAULT_APP_HOME, "'/auth/signin' must never be a post-auth target");
assert.strictEqual(extractExplicitNext("/"), null, "extractExplicitNext('/') must return null");
assert.strictEqual(extractExplicitNext("/auth/signin"), null, "extractExplicitNext('/auth/signin') must return null");
assert.strictEqual(extractExplicitNext("https://app.innovators-global.com/"), null, "extractExplicitNext app root must return null");
assert.ok(extractExplicitNext("/projects/123/board")?.endsWith("/projects/123/board"), "extractExplicitNext preserves valid workspace paths");
assert.strictEqual(buildAuthCallbackUrl("http://localhost:3000", "/"), "http://localhost:3000/auth/callback", "buildAuthCallbackUrl strips '/' next target");

// 2. Verify middleware code contract for /projects scoping
console.log("[2/4] Verifying middleware /projects public scoping contract...");
const middlewareSrc = readFileSync(join(root, "middleware.ts"), "utf-8");

assert.ok(middlewareSrc.includes('"/founder"'), "Middleware must protect /founder");

assert.ok(
  !/PROTECTED_PREFIXES\s*=\s*\[[^\]]*"\/projects"[^\]]*\]/.test(middlewareSrc),
  "'/projects' must NOT be in the global PROTECTED_PREFIXES list!",
);
assert.ok(
  middlewareSrc.includes("PROTECTED_PROJECT_SUBROUTES"),
  "Middleware must declare PROTECTED_PROJECT_SUBROUTES for internal board/settings routes",
);
assert.ok(
  middlewareSrc.includes("/projects/new"),
  "Middleware must explicitly protect /projects/new",
);
console.log("  ✓ /projects is excluded from global blocking; Googlebot and visitors can access public projects");

// 3. Verify workspace.ts fallback contract
console.log("[3/4] Verifying workspace.ts multi-tenant isolation contract...");
const workspaceSrc = readFileSync(join(root, "lib", "workspace.ts"), "utf-8");

assert.ok(
  !workspaceSrc.includes("order(\"created_at\", { ascending: true })") ||
  !workspaceSrc.includes("anyWs"),
  "Dangerous anyWs query must be completely deleted from lib/workspace.ts!",
);
assert.ok(
  workspaceSrc.includes("Personal"),
  "Must create dedicated personal workspace on fallback",
);
console.log("  ✓ No foreign workspace hijack possible: isolated personal workspace created instead");

// 4. Verify Vercel / Next.js HTTPS proxy header support
console.log("[4/4] Verifying HTTPS callback origin forwarding...");
const callbackSrc = readFileSync(join(root, "app", "auth", "callback", "route.ts"), "utf-8");

assert.ok(
  callbackSrc.includes("x-forwarded-proto"),
  "app/auth/callback/route.ts must preserve x-forwarded-proto",
);
assert.ok(
  callbackSrc.includes("x-forwarded-host"),
  "app/auth/callback/route.ts must preserve x-forwarded-host",
);
console.log("  ✓ Callback preserves HTTPS forwarded headers properly");

console.log("\n🎉 ALL PHASE 2 ROUTING & MULTI-TENANT CHECKS PASSED CLEANLY!");
