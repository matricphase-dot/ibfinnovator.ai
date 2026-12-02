import { NextResponse } from "next/server";
import { requireUser } from "@/lib/supabase/server";
import { apiError } from "@/lib/api";

export async function GET(req: Request) {
  try {
    const { supabase } = await requireUser();
    const { searchParams } = new URL(req.url);
    const rawQ = searchParams.get("q")?.trim() || "";
    const sanitized = rawQ.replace(/[%,"'()*.[\]]/g, "").trim().slice(0, 80);

    if (!sanitized) {
      return NextResponse.json({ messages: [] });
    }

    const { data, error } = await supabase
      .from("messages")
      .select(
        "id, channel_id, sender_id, content, created_at, sender:profiles!sender_id(id, name, full_name, username, avatar_url)",
      )
      .not("channel_id", "is", null)
      .is("deleted_at", null)
      .ilike("content", `%${sanitized}%`)
      .order("created_at", { ascending: false })
      .limit(25);

    if (error) throw error;
    return NextResponse.json({ messages: data || [] });
  } catch (e) {
    return apiError(e, "chat.search");
  }
}
