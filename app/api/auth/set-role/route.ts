import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/supabase/server";

export async function POST(req: Request) {
  try {
    const { supabase, user } = await requireUser();
    const parsed = z
      .object({ role: z.enum(["FOUNDER", "STUDENT", "EMPLOYEE"]) })
      .safeParse(await req.json().catch(() => null));
    if (!parsed.success)
      return NextResponse.json({ error: "Invalid role" }, { status: 400 });
    // Postgres user_role enum and set_onboarding_role() support FOUNDER | STUDENT;
    // Startup Team (EMPLOYEE) maps onto the builder/collaborator STUDENT role.
    const dbRole = parsed.data.role === "FOUNDER" ? "FOUNDER" : "STUDENT";
    const { error } = await supabase.rpc("set_onboarding_role", {
      p_role: dbRole,
    });
    if (error) throw error;
    return NextResponse.json({ ok: true, profileId: user.id, role: dbRole });
  } catch (e: any) {
    const message = e.message || "Unable to set role";
    return NextResponse.json(
      { error: message },
      {
        status:
          message === "UNAUTHORIZED"
            ? 401
            : message === "PROFILE_NOT_FOUND"
              ? 404
              : 400,
      },
    );
  }
}
