import "server-only";
import { supabaseAdmin } from "@/lib/supabase/admin";
import {
  normalizeReferralCode,
  REFERRAL_CODE_REGEX,
  REFERRAL_COOKIE_NAME,
} from "@/lib/auth/domain";

export { normalizeReferralCode, REFERRAL_CODE_REGEX, REFERRAL_COOKIE_NAME };

export interface ReferralValidationResult {
  valid: boolean;
  code?: string;
  label?: string;
  reason?: string;
  id?: string;
  usesCount?: number;
  maxUses?: number | null;
}

export async function validateReferralCode(
  rawCode: unknown,
): Promise<ReferralValidationResult> {
  const code = normalizeReferralCode(rawCode);
  if (!code) {
    return {
      valid: false,
      reason: "Referral code must be 3–32 characters (letters, numbers, _ or -)",
    };
  }

  try {
    const { data, error } = await supabaseAdmin
      .from("referral_codes")
      .select("id, code, label, is_active, max_uses, uses_count, expires_at")
      .eq("code", code)
      .maybeSingle();

    if (error) {
      if (error.code === "42P01") {
        return { valid: false, reason: "Referral tracking is not initialized yet" };
      }
      throw error;
    }

    if (!data) {
      return { valid: false, reason: "Referral code not found" };
    }
    if (!data.is_active) {
      return { valid: false, reason: "This referral code is no longer active" };
    }
    if (data.expires_at && new Date(data.expires_at).getTime() <= Date.now()) {
      return { valid: false, reason: "This referral code has expired" };
    }
    if (
      typeof data.max_uses === "number" &&
      data.uses_count >= data.max_uses
    ) {
      return { valid: false, reason: "This referral code has reached its usage limit" };
    }

    return {
      valid: true,
      id: data.id,
      code: data.code,
      label: data.label,
      usesCount: data.uses_count,
      maxUses: data.max_uses,
    };
  } catch {
    return { valid: false, reason: "Unable to validate referral code right now" };
  }
}

export async function claimReferralCodeForUser(params: {
  userId: string;
  rawCode: unknown;
  signupMethod?: string;
}): Promise<{ claimed: boolean; code?: string; reason?: string }> {
  const code = normalizeReferralCode(params.rawCode);
  if (!code) {
    return { claimed: false, reason: "Invalid referral code" };
  }

  try {
    // Do not double-attribute a user who already has a referral signup record
    const { data: existingClaim } = await supabaseAdmin
      .from("referral_signups")
      .select("id, code")
      .eq("user_id", params.userId)
      .maybeSingle();

    if (existingClaim) {
      return {
        claimed: false,
        code: existingClaim.code,
        reason: "User already attributed",
      };
    }

    const validation = await validateReferralCode(code);
    if (!validation.valid || !validation.id || !validation.code) {
      return { claimed: false, reason: validation.reason };
    }

    const method = (params.signupMethod || "email").slice(0, 32);

    const { error: insertError } = await supabaseAdmin
      .from("referral_signups")
      .insert({
        referral_code_id: validation.id,
        code: validation.code,
        user_id: params.userId,
        signup_method: method,
      });

    if (insertError) {
      // Unique constraint on user_id prevents double-counting under concurrency
      if (insertError.code === "23505") {
        return { claimed: false, reason: "User already attributed" };
      }
      throw insertError;
    }

    // Recalculate exact count from referral_signups so concurrent claims stay accurate
    const { count } = await supabaseAdmin
      .from("referral_signups")
      .select("id", { count: "exact", head: true })
      .eq("referral_code_id", validation.id);

    await supabaseAdmin
      .from("referral_codes")
      .update({
        uses_count: typeof count === "number" ? count : (validation.usesCount || 0) + 1,
        updated_at: new Date().toISOString(),
      })
      .eq("id", validation.id);

    // Best-effort analytics log
    void supabaseAdmin
      .from("analytics_events")
      .insert({
        user_id: params.userId,
        event_type: "referral_signup",
        metadata: {
          code: validation.code,
          referral_code_id: validation.id,
          signup_method: method,
        },
      })
      .then(() => {}, () => {});

    return { claimed: true, code: validation.code };
  } catch {
    return { claimed: false, reason: "Failed to record referral attribution" };
  }
}
