import { NextResponse } from "next/server";
import { z } from "zod";
import { requireReferralAdmin } from "@/lib/security/admin";
import { supabaseAdmin } from "@/lib/supabase/admin";

const patchSchema = z.object({
  is_active: z.boolean().optional(),
  label: z.string().trim().min(2).max(120).optional(),
  owner_name: z.string().trim().max(100).nullable().optional(),
  notes: z.string().trim().max(500).nullable().optional(),
  max_uses: z.number().int().positive().max(1000000).nullable().optional(),
});

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireReferralAdmin("/api/admin/referrals/[id]");
    const { id } = await params;
    if (!z.string().uuid().safeParse(id).success) {
      return NextResponse.json({ error: "Invalid referral code id" }, { status: 400 });
    }
    const parsed = patchSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
    }

    const { data, error } = await supabaseAdmin
      .from("referral_codes")
      .update({
        ...parsed.data,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select("*")
      .single();

    if (error) throw error;
    return NextResponse.json(data);
  } catch (e: any) {
    const msg = e?.message || "";
    const status = msg === "UNAUTHORIZED" ? 401 : msg === "FORBIDDEN" ? 403 : 500;
    return NextResponse.json(
      { error: status === 500 ? "Unable to update referral code" : msg },
      { status },
    );
  }
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await requireReferralAdmin("/api/admin/referrals/[id]");
    const { id } = await params;
    if (!z.string().uuid().safeParse(id).success) {
      return NextResponse.json({ error: "Invalid referral code id" }, { status: 400 });
    }
    const { error } = await supabaseAdmin
      .from("referral_codes")
      .delete()
      .eq("id", id);

    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (e: any) {
    const msg = e?.message || "";
    const status = msg === "UNAUTHORIZED" ? 401 : msg === "FORBIDDEN" ? 403 : 500;
    return NextResponse.json(
      { error: status === 500 ? "Unable to delete referral code" : msg },
      { status },
    );
  }
}
