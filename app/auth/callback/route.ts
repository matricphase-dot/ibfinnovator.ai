import { NextResponse } from "next/server";
import { createServerClient } from "@supabase/ssr";
import type { EmailOtpType } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import {
  getSharedCookieOptions,
  extractExplicitNext,
  getDefaultHomeForRole,
  DEFAULT_APP_HOME,
  IS_PROD,
  APP_ORIGIN,
  MARKETING_ORIGIN,
} from "@/lib/auth/domain";
import { claimReferralCodeForUser, REFERRAL_COOKIE_NAME } from "@/lib/referrals";

function getRequestOrigin(request: Request, url: URL): string {
  const rawHost =
    request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    request.headers.get("host") ||
    url.host;
  const host = rawHost.toLowerCase().split(":")[0];
  if (
    IS_PROD &&
    (host === "innovators-global.com" ||
      host === "www.innovators-global.com" ||
      host === "app.innovators-global.com")
  ) {
    return MARKETING_ORIGIN;
  }
  const proto =
    request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ||
    url.protocol.replace(":", "");
  return `${proto}://${rawHost}`;
}

/**
 * ROOT (Supabase-only): PKCE/OAuth code exchange & OTP token verification.
 * Supabase redirects here with ?code=… (or ?token_hash=…&type=…) after email verification, password reset, Google, or LinkedIn.
 * Hardened with provider error handling, cookie propagation, and smart onboarding routing.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const requestOrigin = getRequestOrigin(request, url);

  // 1. Handle OAuth provider errors (e.g. user cancelled login)
  const oauthError = url.searchParams.get("error");
  const oauthErrorDesc = url.searchParams.get("error_description");
  if (oauthError) {
    const message = oauthErrorDesc || oauthError || "Authentication cancelled";
    return NextResponse.redirect(
      new URL(`/auth/signin?error=${encodeURIComponent(message)}`, requestOrigin),
    );
  }

  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const otpType = url.searchParams.get("type") as EmailOtpType | null;
  const store = await cookies();
  const rawNext = url.searchParams.get("next") ?? store.get("ibf_auth_next")?.value;
  const explicitNext = extractExplicitNext(rawNext);
  let next = explicitNext ?? DEFAULT_APP_HOME;

  const sharedCookieOpts = getSharedCookieOptions();
  const response = NextResponse.redirect(new URL(next, requestOrigin));
  if (store.has("ibf_auth_next")) {
    response.cookies.set("ibf_auth_next", "", { ...sharedCookieOpts, maxAge: 0 });
  }
  const rawReferral =
    url.searchParams.get("ref") ?? store.get(REFERRAL_COOKIE_NAME)?.value ?? null;
  if (store.has(REFERRAL_COOKIE_NAME)) {
    response.cookies.set(REFERRAL_COOKIE_NAME, "", { ...sharedCookieOpts, maxAge: 0 });
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookieOptions: sharedCookieOpts,
      cookies: {
        getAll: () => store.getAll(),
        setAll(values) {
          values.forEach(({ name, value, options }) => {
            const merged = { ...options, ...sharedCookieOpts };
            response.cookies.set(name, value, merged);
            try {
              store.set(name, value, merged);
            } catch {
              // Server component read-only fallback
            }
          });
        },
      },
    },
  );

  if (code) {
    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
    if (exchangeError) {
      return NextResponse.redirect(
        new URL(
          `/auth/signin?error=${encodeURIComponent(exchangeError.message || "Failed to authenticate")}`,
          requestOrigin,
        ),
      );
    }
  } else if (tokenHash && otpType) {
    const { error: verifyError } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: otpType,
    });
    if (verifyError) {
      return NextResponse.redirect(
        new URL(
          `/auth/signin?error=${encodeURIComponent(verifyError.message || "Failed to verify link")}`,
          requestOrigin,
        ),
      );
    }
  }

  // 2. Smart Routing: inspect onboarding state for authenticated sessions
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      // If user is performing password recovery, direct them to reset-password
      if (next.includes("/auth/reset-password")) {
        response.headers.set("Location", new URL(next, requestOrigin).toString());
        return response;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("role, onboarding_completed, created_at")
        .eq("id", user.id)
        .maybeSingle();

      // Attribute optional referral code only for new signups that haven't completed onboarding
      const effectiveRef = rawReferral || (user.user_metadata?.referral_code as string | undefined);
      if (effectiveRef && (!profile || !profile.onboarding_completed)) {
        const provider = String(
          user.app_metadata?.provider ||
            user.identities?.[0]?.provider ||
            "email",
        );
        await claimReferralCodeForUser({
          userId: user.id,
          rawCode: effectiveRef,
          signupMethod: provider,
        });
      }

      // If newly created user has not completed onboarding, route them to role selection.
      // Otherwise route Founder -> /founder and Student -> /dashboard when no explicit ?next= was requested.
      if (!profile || !profile.onboarding_completed) {
        if (!explicitNext || next.includes("/dashboard") || next.includes("/founder")) {
          next = IS_PROD ? `${APP_ORIGIN}/auth/choose-role` : "/auth/choose-role";
        }
      } else if (!explicitNext) {
        next = getDefaultHomeForRole(profile.role);
      }
    }
  } catch {
    // Best-effort smart routing; fallback to sanitized next
  }

  response.headers.set("Location", new URL(next, requestOrigin).toString());
  return response;
}
