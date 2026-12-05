import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { claimReferralCodeForUser } from "@/lib/referrals";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";

const bodySchema = z.object({
  code: z.string().trim().min(3).max(32),
  method: z.string().trim().max(32).optional(),
});

export async function GET() {
  try {
    const { user } = await requireUser();
    const { data } = await supabaseAdmin
      .from("referral_signups")
      .select("code")
      .eq("user_id", user.id)
      .maybeSingle();

    return NextResponse.json({
      claimed: Boolean(data?.code),
      code: data?.code ?? null,
    });
  } catch (e: any) {
    const message = e?.message || "Authentication required";
    return NextResponse.json(
      { error: message },
      { status: message === "UNAUTHORIZED" ? 401 : 500 },
    );
  }
}

export async function POST(req: Request) {
  try {
    const { supabase, user } = await requireUser();
    const limit = checkRateLimit(`${user.id}:referral-claim`, 5, 60);
    if (!limit.allowed) return rateLimitResponse(limit);

    const parsed = bodySchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid referral code format" },
        { status: 400 },
      );
    }

    // Only attribute accounts that have not completed onboarding and were created within 24h
    const { data: profile } = await supabase
      .from("profiles")
      .select("onboarding_completed, created_at")
      .eq("id", user.id)
      .maybeSingle();

    const createdMs = profile?.created_at ? Date.parse(profile.created_at) : Date.now();
    const isFreshSignup =
      !profile?.onboarding_completed &&
      Date.now() - createdMs < 24 * 60 * 60 * 1000;

    if (!isFreshSignup) {
      return NextResponse.json({
        claimed: false,
        reason: "Referral attribution applies only to new sign-ups",
      });
    }

    const result = await claimReferralCodeForUser({
      userId: user.id,
      rawCode: parsed.data.code,
      signupMethod: parsed.data.method || "email",
    });

    return NextResponse.json(result);
  } catch (e: any) {
    const message = e?.message || "Authentication required";
    return NextResponse.json(
      { error: message },
      { status: message === "UNAUTHORIZED" ? 401 : 500 },
    );
  }
}
