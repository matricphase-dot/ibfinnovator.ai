import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import {
  IS_PROD,
  COOKIE_DOMAIN,
  MARKETING_ORIGIN,
  APP_ORIGIN,
  DEFAULT_APP_HOME,
  getDefaultHomeForRole,
  extractExplicitNext,
  getSharedCookieOptions,
  isReferralAdminEmail,
} from "@/lib/auth/domain";

function rejectCrossSiteMutation(req: NextRequest): NextResponse | null {
  const method = req.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS")
    return null;
  if (!req.nextUrl.pathname.startsWith("/api/")) return null;
  if (req.headers.get("sec-fetch-site") === "cross-site") {
    return NextResponse.json(
      { error: "Cross-site request rejected" },
      { status: 403 },
    );
  }
  const origin =
    req.headers.get("origin") ?? req.headers.get("referer") ?? null;
  if (!origin) return null; // non-browser client (curl/native) — auth+RLS remain the gate
  try {
    const originHost = new URL(
      origin.startsWith("http") ? origin : `https://${origin}`,
    ).host.toLowerCase().split(":")[0];

    // Whitelist production domains
    if (
      originHost === "innovators-global.com" ||
      originHost === "www.innovators-global.com" ||
      originHost === "app.innovators-global.com"
    ) {
      return null;
    }

    const hostHeader = (
      req.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
      req.headers.get("host") ||
      ""
    ).toLowerCase().split(":")[0];

    if (
      originHost === hostHeader ||
      originHost === "localhost" ||
      originHost === "127.0.0.1"
    ) {
      return null;
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL;
    if (appUrl && originHost === new URL(appUrl).host.toLowerCase().split(":")[0]) {
      return null;
    }

    return NextResponse.json({ error: "Origin not allowed" }, { status: 403 });
  } catch {
    return NextResponse.json({ error: "Origin not allowed" }, { status: 403 });
  }
}

const PROTECTED_PREFIXES = [
  "/admin",
  "/dashboard",
  "/founder",
  "/profile",
  "/pitch-deck",
  "/settings",
  "/chat",
  "/team",
  "/meetings",
  "/analytics",
  "/notifications",
  "/applications",
  "/bookmarks",
  "/auth/complete-onboarding",
  "/auth/choose-role",
  "/problem-statements",
  "/your-issues",
];

const PROTECTED_PROJECT_SUBROUTES = [
  "/board",
  "/list",
  "/cycles",
  "/modules",
  "/pages",
  "/analytics",
  "/settings",
];

function isProtectedPath(pathname: string): boolean {
  if (PROTECTED_PREFIXES.some((p) => pathname === p || pathname.startsWith(p + "/"))) {
    return true;
  }

  // Creating a new project requires authentication
  if (pathname === "/projects/new" || pathname.startsWith("/projects/new/")) {
    return true;
  }

  // Internal workspace project management subroutes require authentication
  if (pathname.startsWith("/projects/")) {
    const segments = pathname.split("/").filter(Boolean);
    if (segments.length >= 3) {
      const sub = `/${segments[2]}`;
      if (PROTECTED_PROJECT_SUBROUTES.includes(sub)) {
        return true;
      }
    }
  }

  return false;
}

function touchPresenceCookie(response: NextResponse, req: NextRequest): NextResponse {
  const cookieName = "ibf_seen";
  const last = Number(req.cookies.get(cookieName)?.value || 0);
  const now = Date.now();
  if (now - last < 60000) return response;

  response.cookies.set(cookieName, String(now), {
    httpOnly: true,
    secure: IS_PROD,
    sameSite: "lax",
    path: "/",
    domain: COOKIE_DOMAIN,
    maxAge: 120,
  });
  return response;
}

export default async function middleware(req: NextRequest) {
  const csrfRejection = rejectCrossSiteMutation(req);
  if (csrfRejection) return csrfRejection;

  const host = (
    req.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    req.headers.get("host") ||
    ""
  ).toLowerCase().split(":")[0];

  const { pathname, search } = req.nextUrl;

  // 1. Handle /@username and /@username/deck rewrites (runs before static check so usernames with dots work)
  if (pathname.startsWith("/@")) {
    const rest = pathname.slice(2);
    const [username, sub] = rest.split("/");
    if (username) {
      const url = req.nextUrl.clone();
      url.pathname =
        sub === "deck" ? `/portfolio/${username}/deck` : `/portfolio/${username}`;
      return NextResponse.rewrite(url);
    }
  }

  // 2. Let API, Next.js internal chunks, and static assets pass through without page redirects
  const isStaticAsset =
    pathname.startsWith("/api/") ||
    pathname.startsWith("/_next/") ||
    pathname === "/favicon.ico" ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml" ||
    /\.(?:ico|png|jpg|jpeg|gif|svg|webp|woff|woff2|ttf|eot|css|js|map|txt|xml|json)$/i.test(pathname);

  if (isStaticAsset) {
    return NextResponse.next();
  }

  // Determine domain
  const isAppDomain = host.startsWith("app.");
  const isMarketingDomain =
    host === "innovators-global.com" ||
    host === "www.innovators-global.com";

  // Forward OAuth/email verification codes that fall back to Site URL "/" into /auth/callback
  if (
    pathname === "/" &&
    (req.nextUrl.searchParams.has("code") ||
      req.nextUrl.searchParams.has("token_hash") ||
      req.nextUrl.searchParams.has("error"))
  ) {
    const callbackOrigin =
      isAppDomain || isMarketingDomain
        ? MARKETING_ORIGIN
        : IS_PROD && host
          ? `https://${host}`
          : req.nextUrl.origin;
    return NextResponse.redirect(new URL(`/auth/callback${search}`, callbackOrigin));
  }

  // Initialize Supabase client to check session
  let response = NextResponse.next({ request: req });
  let userId: string | null = null;
  let userEmail: string | null = null;
  let supabase: ReturnType<typeof createServerClient> | null = null;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const sharedCookieOpts = getSharedCookieOptions();

  if (url && key) {
    supabase = createServerClient(url, key, {
      cookies: {
        getAll: () => req.cookies.getAll(),
        setAll(items) {
          items.forEach(({ name, value }) => req.cookies.set(name, value));
          response = NextResponse.next({ request: req });
          items.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, {
              ...options,
              ...sharedCookieOpts,
            }),
          );
        },
      },
      cookieOptions: sharedCookieOpts,
    });

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      userId = user?.id ?? null;
      userEmail = user?.email ?? null;
    } catch {
      userId = null;
      userEmail = null;
    }
  }

  // Helper to copy any refreshed cookies to a redirect response
  function createRedirect(targetUrl: string | URL): NextResponse {
    const redirectResponse = NextResponse.redirect(targetUrl);
    response.cookies.getAll().forEach((c) => {
      redirectResponse.cookies.set(c.name, c.value, {
        domain: COOKIE_DOMAIN,
        path: "/",
        sameSite: "lax",
        secure: IS_PROD,
      });
    });
    return redirectResponse;
  }

  async function getRoleDestination(): Promise<string> {
    if (!supabase || !userId) return DEFAULT_APP_HOME;
    try {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role, onboarding_completed")
        .eq("id", userId)
        .maybeSingle();
      if (profile && !profile.onboarding_completed) {
        return IS_PROD ? `${APP_ORIGIN}/auth/choose-role` : "/auth/choose-role";
      }
      return getDefaultHomeForRole(profile?.role);
    } catch {
      return DEFAULT_APP_HOME;
    }
  }

  // ---------------------------------------------------------------------------
  // SCENARIO A: Request is on APP subdomain (app.innovators-global.com)
  // ---------------------------------------------------------------------------
  if (isAppDomain) {
    // Public informational pages belong on the marketing apex
    if (pathname === "/privacy" || pathname === "/help") {
      return createRedirect(`${MARKETING_ORIGIN}${pathname}${search}`);
    }

    // Public projects directory & public project profiles belong on the marketing apex
    if (!isProtectedPath(pathname) && (pathname === "/projects" || pathname.startsWith("/projects/"))) {
      return createRedirect(`${MARKETING_ORIGIN}${pathname}${search}`);
    }

    // If NOT authenticated -> Redirect to signin on marketing apex
    if (!userId) {
      const targetPath = pathname === "/" ? "/dashboard" : `${pathname}${search}`;
      const intendedDestination = `${APP_ORIGIN}${targetPath}`;
      const signinUrl = new URL(`${MARKETING_ORIGIN}/auth/signin`);
      signinUrl.searchParams.set("next", intendedDestination);
      return createRedirect(signinUrl);
    }

    // Authenticated on app domain:
    // Restrict /admin/* exclusively to the authorized referral admin email
    if ((pathname === "/admin" || pathname.startsWith("/admin/")) && !isReferralAdminEmail(userEmail)) {
      return createRedirect(await getRoleDestination());
    }
    // If hitting root "/" or auth pages on app -> route by role (/founder vs /dashboard)
    if (pathname === "/" || pathname === "/auth/signin" || pathname === "/auth/signup") {
      return createRedirect(await getRoleDestination());
    }

    // Allow authenticated access to app routes and touch presence
    return touchPresenceCookie(response, req);
  }

  // ---------------------------------------------------------------------------
  // SCENARIO B: Request is on MARKETING apex domain (innovators-global.com)
  // ---------------------------------------------------------------------------
  if (isMarketingDomain) {
    // 1. Auth pages (/auth/signin, /auth/signup)
    if (pathname === "/auth/signin" || pathname === "/auth/signup") {
      if (userId) {
        // Already logged in! Redirect to target or role home (/founder vs /dashboard)
        const destination =
          extractExplicitNext(req.nextUrl.searchParams.get("next")) ||
          (await getRoleDestination());
        return createRedirect(destination);
      }
      return response;
    }

    // 2. Auth callback / forgot / reset
    if (pathname.startsWith("/auth/")) {
      return response;
    }

    // 3. Workspace / Protected routes hit directly on marketing domain
    if (isProtectedPath(pathname)) {
      if (userId) {
        // Authenticated -> move to app subdomain
        return createRedirect(`${APP_ORIGIN}${pathname}${search}`);
      } else {
        // Unauthenticated -> redirect to signin on current marketing host with next param
        const intendedDestination = `${APP_ORIGIN}${pathname}${search}`;
        const marketingBase = IS_PROD ? `https://${host}` : MARKETING_ORIGIN;
        const signinUrl = new URL(`${marketingBase}/auth/signin`);
        signinUrl.searchParams.set("next", intendedDestination);
        return createRedirect(signinUrl);
      }
    }

    // 4. Public marketing routes (/ landing, /help, /portfolio, etc.)
    return response;
  }

  // ---------------------------------------------------------------------------
  // SCENARIO C: Local Development or Preview Environments (localhost / IP)
  // ---------------------------------------------------------------------------
  if (isProtectedPath(pathname)) {
    if (!userId) {
      const redirect = req.nextUrl.clone();
      redirect.pathname = "/auth/signin";
      redirect.searchParams.set("next", `${pathname}${search}`);
      return createRedirect(redirect);
    }
    if ((pathname === "/admin" || pathname.startsWith("/admin/")) && !isReferralAdminEmail(userEmail)) {
      return createRedirect(new URL(await getRoleDestination(), req.url));
    }
    return touchPresenceCookie(response, req);
  }

  if (userId && (pathname === "/auth/signin" || pathname === "/auth/signup")) {
    const destination =
      extractExplicitNext(req.nextUrl.searchParams.get("next")) ||
      (await getRoleDestination());
    return createRedirect(destination);
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|_vercel/|favicon.ico|sw.js|manifest.json|icons/).*)",
  ],
};
