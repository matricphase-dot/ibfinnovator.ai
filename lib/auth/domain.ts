/**
 * Multi-domain and cross-subdomain authentication configuration.
 * - Apex: https://innovators-global.com (public landing, marketing, public portfolios, /help, /auth/*)
 * - App:  https://app.innovators-global.com (authenticated workspace: /dashboard, /projects, /chat, etc.)
 * - Shared cookie domain: .innovators-global.com
 */

export const IS_PROD = process.env.NODE_ENV === "production";

export const COOKIE_DOMAIN = IS_PROD ? ".innovators-global.com" : undefined;

export const MARKETING_ORIGIN = IS_PROD
  ? "https://innovators-global.com"
  : (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000");

/** Canonical SEO origin matching the live production host (apex redirects 308 -> www). */
export const CANONICAL_ORIGIN = IS_PROD
  ? "https://www.innovators-global.com"
  : (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000");

export const APP_ORIGIN = IS_PROD
  ? "https://app.innovators-global.com"
  : (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000");

export const DEFAULT_APP_HOME = IS_PROD
  ? "https://app.innovators-global.com/dashboard"
  : "/dashboard";

export function getRoleHomePath(role?: string | null): string {
  const normalized = (role || "").toUpperCase();
  if (normalized === "FOUNDER" || normalized === "SUPER_ADMIN") {
    return "/founder";
  }
  return "/dashboard";
}

export function getDefaultHomeForRole(role?: string | null): string {
  const path = getRoleHomePath(role);
  return IS_PROD ? `${APP_ORIGIN}${path}` : path;
}

export const DEFAULT_SIGNIN_URL = `${MARKETING_ORIGIN}/auth/signin`;

/**
 * Builds the canonical signin URL on the marketing apex domain
 * with an optional encoded target destination on the app domain.
 */
export function getSigninUrl(nextPath?: string): string {
  if (!nextPath) return DEFAULT_SIGNIN_URL;
  const target = nextPath.startsWith("http")
    ? nextPath
    : `${APP_ORIGIN}${nextPath.startsWith("/") ? nextPath : "/" + nextPath}`;
  return `${DEFAULT_SIGNIN_URL}?next=${encodeURIComponent(target)}`;
}

function isNonDestinationPath(pathname: string): boolean {
  return (
    pathname === "/" ||
    pathname === "/auth/signin" ||
    pathname === "/auth/signup" ||
    pathname.startsWith("/auth/callback")
  );
}

/**
 * Returns a sanitized explicit post-auth redirect target, or null when the input
 * is empty or points to the landing/auth entry pages (so callers fall back to role home).
 */
export function extractExplicitNext(raw: string | null | undefined): string | null {
  if (!raw || typeof raw !== "string") return null;
  const t = raw.trim();
  if (!t) return null;

  try {
    if (t.startsWith("http://") || t.startsWith("https://")) {
      const parsed = new URL(t);
      if (isNonDestinationPath(parsed.pathname)) return null;
    } else if (isNonDestinationPath(t.split("?")[0].split("#")[0])) {
      return null;
    }
  } catch {
    return null;
  }

  return sanitizeNext(t);
}

export const REFERRAL_ADMIN_EMAILS = [
  "aadityamehra289@gmail.com",
  "siddeshnwagh01@gmail.com",
] as const;

export const REFERRAL_ADMIN_EMAIL = REFERRAL_ADMIN_EMAILS[0];

export function isReferralAdminEmail(email?: string | null): boolean {
  if (typeof email !== "string") return false;
  const normalized = email.trim().toLowerCase();
  return (REFERRAL_ADMIN_EMAILS as readonly string[]).includes(normalized);
}

export const REFERRAL_CODE_REGEX = /^[A-Z0-9_-]{3,32}$/;
export const REFERRAL_COOKIE_NAME = "ibf_referral_code";

export function normalizeReferralCode(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const cleaned = raw.trim().toUpperCase();
  if (!cleaned || !REFERRAL_CODE_REGEX.test(cleaned)) return null;
  return cleaned;
}

/**
 * Builds the canonical OAuth / email verification callback URL.
 * Uses MARKETING_ORIGIN on production domains (including www/app) so redirectTo
 * always matches the Supabase allowlist.
 */
export function buildAuthCallbackUrl(
  browserOrigin: string,
  nextTarget?: string | null,
  referralCode?: string | null,
): string {
  let base = browserOrigin;
  try {
    const host = new URL(browserOrigin).hostname.toLowerCase();
    if (
      IS_PROD &&
      (host === "innovators-global.com" ||
        host === "www.innovators-global.com" ||
        host === "app.innovators-global.com")
    ) {
      base = MARKETING_ORIGIN;
    }
  } catch {
    base = MARKETING_ORIGIN;
  }

  const callbackUrl = new URL("/auth/callback", base);
  const explicitNext = extractExplicitNext(nextTarget);
  if (explicitNext) {
    callbackUrl.searchParams.set("next", explicitNext);
  }
  const cleanRef = normalizeReferralCode(referralCode);
  if (cleanRef) {
    callbackUrl.searchParams.set("ref", cleanRef);
  }
  return callbackUrl.toString();
}

/**
 * Validates and sanitizes a post-auth redirect target.
 * Only allows trusted origins (app.innovators-global.com, localhost in dev)
 * or local relative paths. Never redirects post-auth back to "/" or auth entry pages.
 */
export function sanitizeNext(raw: string | null | undefined): string {
  if (!raw || typeof raw !== "string") {
    return DEFAULT_APP_HOME;
  }
  const t = raw.trim();

  // 1. Explicit app subdomain destination (or localhost in dev)
  if (
    t.startsWith("https://app.innovators-global.com/") ||
    t === "https://app.innovators-global.com" ||
    (!IS_PROD &&
      (t.startsWith("http://localhost:3000/") ||
        t === "http://localhost:3000" ||
        t.startsWith("http://127.0.0.1:3000/") ||
        t === "http://127.0.0.1:3000"))
  ) {
    try {
      const parsed = new URL(t);
      if (isNonDestinationPath(parsed.pathname)) {
        return DEFAULT_APP_HOME;
      }
    } catch {
      return DEFAULT_APP_HOME;
    }
    return t;
  }

  // 2. Local relative path (e.g. /dashboard, /projects/123)
  if (
    t.startsWith("/") &&
    !t.startsWith("//") &&
    !t.startsWith("/\\") &&
    !t.includes("\\") &&
    !t.includes("://") &&
    !/[\x00-\x1F\x7F]/.test(t) &&
    !/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(t)
  ) {
    const cleanPath = t.split("?")[0].split("#")[0];
    if (isNonDestinationPath(cleanPath)) {
      return DEFAULT_APP_HOME;
    }

    // In production, app routes belong on the app subdomain
    if (IS_PROD) {
      const isPublicProject =
        (t === "/projects" || t.startsWith("/projects/")) &&
        !t.startsWith("/projects/new") &&
        !/\/(?:board|list|cycles|modules|pages|analytics|settings)(?:\/|$)/.test(t);

      if (
        t === "/help" ||
        t === "/privacy" ||
        t.startsWith("/portfolio/") ||
        isPublicProject ||
        t === "/auth/forgot-password" ||
        t === "/auth/reset-password"
      ) {
        return `${MARKETING_ORIGIN}${t}`;
      }
      return `${APP_ORIGIN}${t}`;
    }
    return t;
  }

  return DEFAULT_APP_HOME;
}

export function getSharedCookieOptions() {
  return {
    domain: COOKIE_DOMAIN,
    path: "/",
    sameSite: "lax" as const,
    secure: IS_PROD,
  };
}
