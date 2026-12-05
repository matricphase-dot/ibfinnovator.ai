import { NextResponse } from "next/server";
import { z } from "zod";
import { requireReferralAdmin } from "@/lib/security/admin";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { normalizeReferralCode, REFERRAL_CODE_REGEX } from "@/lib/referrals";

const createSchema = z.object({
  code: z.string().trim().max(32).optional(),
  label: z.string().trim().min(2).max(120),
  owner_name: z.string().trim().max(100).optional().nullable(),
  owner_email: z
    .string()
    .trim()
    .email()
    .max(120)
    .optional()
    .nullable()
    .or(z.literal("")),
  notes: z.string().trim().max(500).optional().nullable(),
  max_uses: z.number().int().positive().max(1000000).optional().nullable(),
  expires_at: z.string().trim().optional().nullable(),
});

function generateRandomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "IBF-";
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export async function GET() {
  try {
    await requireReferralAdmin("/api/admin/referrals");

    const [{ data: codes, error: codesError }, { data: signups, error: signupsError }] =
      await Promise.all([
        supabaseAdmin
          .from("referral_codes")
          .select("*")
          .order("created_at", { ascending: false }),
        supabaseAdmin
          .from("referral_signups")
          .select(
            "id, referral_code_id, code, user_id, signup_method, created_at, user:profiles!user_id(id, name, full_name, email, username, role, onboarding_completed, created_at)",
          )
          .order("created_at", { ascending: false })
          .limit(200),
      ]);

    if (codesError) {
      if (codesError.code === "42P01") {
        return NextResponse.json(
          {
            error:
              "Referral tables not found. Apply supabase/migrations/20261205000000_referral_codes.sql in Supabase first.",
          },
          { status: 503 },
        );
      }
      throw codesError;
    }
    if (signupsError) throw signupsError;

    return NextResponse.json({
      codes: codes || [],
      signups: signups || [],
    });
  } catch (e: any) {
    const msg = e?.message || "";
    const status = msg === "UNAUTHORIZED" ? 401 : msg === "FORBIDDEN" ? 403 : 500;
    return NextResponse.json(
      { error: status === 500 ? "Unable to load referrals" : msg },
      { status },
    );
  }
}

export async function POST(req: Request) {
  try {
    const admin = await requireReferralAdmin("/api/admin/referrals");
    const parsed = createSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten().fieldErrors },
        { status: 400 },
      );
    }

    const rawCode = parsed.data.code?.trim();
    const finalCode = rawCode
      ? normalizeReferralCode(rawCode)
      : generateRandomCode();

    if (!finalCode || !REFERRAL_CODE_REGEX.test(finalCode)) {
      return NextResponse.json(
        {
          error:
            "Referral code must be 3–32 characters using letters, numbers, _ or -",
        },
        { status: 400 },
      );
    }

    let expiresIso: string | null = null;
    if (parsed.data.expires_at) {
      const dt = new Date(parsed.data.expires_at);
      if (Number.isNaN(dt.getTime())) {
        return NextResponse.json({ error: "Invalid expiration date" }, { status: 400 });
      }
      expiresIso = dt.toISOString();
    }

    const { data, error } = await supabaseAdmin
      .from("referral_codes")
      .insert({
        code: finalCode,
        label: parsed.data.label,
        owner_name: parsed.data.owner_name?.trim() || null,
        owner_email: parsed.data.owner_email?.trim() || null,
        notes: parsed.data.notes?.trim() || null,
        max_uses: parsed.data.max_uses ?? null,
        expires_at: expiresIso,
        created_by: admin.profileId,
      })
      .select("*")
      .single();

    if (error) {
      if (error.code === "23505") {
        return NextResponse.json(
          { error: `Referral code "${finalCode}" already exists` },
          { status: 409 },
        );
      }
      if (error.code === "42P01") {
        return NextResponse.json(
          {
            error:
              "Referral tables not found. Apply supabase/migrations/20261205000000_referral_codes.sql in Supabase first.",
          },
          { status: 503 },
        );
      }
      throw error;
    }

    return NextResponse.json(data, { status: 201 });
  } catch (e: any) {
    const msg = e?.message || "";
    const status = msg === "UNAUTHORIZED" ? 401 : msg === "FORBIDDEN" ? 403 : 500;
    return NextResponse.json(
      { error: status === 500 ? "Unable to create referral code" : msg },
      { status },
    );
  }
}
