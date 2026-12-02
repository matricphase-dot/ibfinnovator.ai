import { NextResponse } from "next/server";
import { requireUser } from "@/lib/supabase/server";
import { apiError } from "@/lib/api";

export async function POST(
  _: Request,
  { params }: { params: Promise<{ channelId: string }> },
) {
  try {
    const { channelId } = await params;
    const { supabase } = await requireUser();

    const { data: allowed, error: accessErr } = await supabase.rpc(
      "can_access_channel",
      { target_channel: channelId },
    );
    if (accessErr) throw accessErr;
    if (!allowed) {
      return NextResponse.json({ error: "Channel not found" }, { status: 404 });
    }

    void Promise.resolve(supabase.rpc("touch_current_profile")).catch(() => {});
    return NextResponse.json({ ok: true, channelId, readAt: new Date().toISOString() });
  } catch (e) {
    return apiError(e, "chat.channels.read");
  }
}
