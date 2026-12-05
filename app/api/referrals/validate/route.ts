import { NextResponse } from "next/server";
import { checkRateLimit, rateLimitResponse } from "@/lib/rate-limit";
import { validateReferralCode } from "@/lib/referrals";

export async function GET(req: Request) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const limit = checkRateLimit(`${ip}:referral-validate`, 30, 60);
    if (!limit.allowed) return rateLimitResponse(limit);

    const url = new URL(req.url);
    const rawCode = url.searchParams.get("code") || "";
    const result = await validateReferralCode(rawCode);

    if (!result.valid) {
      const isFormatError = result.reason?.includes("3–32 characters");
      return NextResponse.json({
        valid: false,
        reason: isFormatError
          ? result.reason
          : "Referral code is invalid or unavailable",
      });
    }

    return NextResponse.json({
      valid: true,
      code: result.code,
      label: result.label,
    });
  } catch {
    return NextResponse.json(
      { valid: false, reason: "Unable to validate referral code" },
      { status: 500 },
    );
  }
}
