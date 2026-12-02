import { NextResponse } from "next/server";
import { supabasePublic } from "@/lib/supabase/public";

export async function GET(
  _: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const cleanCode = code.trim();
  if (!cleanCode) {
    return NextResponse.json({ error: "Missing verification code" }, { status: 400 });
  }

  const { data, error } = await supabasePublic
    .from("certificates")
    .select(
      "id, role_title, started_at, completed_at, verification_code, created_at, receiver:profiles!receiver_id(id, name, full_name, username), issuer:profiles!issued_by(id, name, full_name, company), project:projects(id, title, domain)",
    )
    .eq("verification_code", cleanCode)
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json({ error: "Certificate not found" }, { status: 404 });
  }

  return NextResponse.json(data);
}
