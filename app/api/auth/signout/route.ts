import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSharedCookieOptions } from "@/lib/auth/domain";

export async function POST() {
  try {
    const supabase = await createClient();
    await supabase.auth.signOut();
  } catch {
    // Best-effort server signout; still clear cookies below.
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set("ibf_seen", "", {
    ...getSharedCookieOptions(),
    httpOnly: true,
    maxAge: 0,
  });
  return res;
}
