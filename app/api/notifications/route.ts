import { NextResponse } from "next/server";
import { requireUser } from "@/lib/supabase/server";
import { apiError } from "@/lib/api";

export async function GET() {
  try {
    const { supabase, user } = await requireUser();
    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(50);
    if (error) throw error;
    return NextResponse.json(data || []);
  } catch (e: unknown) {
    return apiError(e, "GET /api/notifications");
  }
}

export async function PATCH() {
  try {
    const { supabase, user } = await requireUser();
    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("user_id", user.id)
      .eq("is_read", false);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (e: unknown) {
    return apiError(e, "PATCH /api/notifications");
  }
}
