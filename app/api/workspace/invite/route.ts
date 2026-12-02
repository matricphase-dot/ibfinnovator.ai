import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/supabase/server";
import { apiError } from "@/lib/api";
import { MARKETING_ORIGIN } from "@/lib/auth/domain";
import { getActiveWorkspace } from "@/lib/workspace";

const inviteSchema = z.object({
  workspaceId: z.string().uuid().optional(),
  email: z.string().trim().email("Please enter a valid email address"),
  role: z.enum(["admin", "member"]).default("member"),
});

export async function POST(req: Request) {
  try {
    const { supabase, user } = await requireUser();
    const body = await req.json().catch(() => ({}));
    const parsed = inviteSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid invite payload" },
        { status: 400 },
      );
    }

    const emailLower = parsed.data.email.toLowerCase();
    if (emailLower === user.email?.toLowerCase()) {
      return NextResponse.json(
        { error: "You are already in this workspace." },
        { status: 400 },
      );
    }

    // Resolve target workspace owned or managed by requester
    const workspace = await getActiveWorkspace(
      supabase,
      user.id,
      parsed.data.workspaceId || null,
    );
    if (!workspace) {
      return NextResponse.json(
        { error: "Workspace not found." },
        { status: 404 },
      );
    }

    // Look up existing user profile by email
    const { data: targetProfile } = await supabase
      .from("profiles")
      .select("id, name, email")
      .ilike("email", emailLower)
      .maybeSingle();

    const signupInviteUrl = `${MARKETING_ORIGIN}/auth/signup?workspace=${workspace.id}`;

    if (!targetProfile?.id) {
      return NextResponse.json({
        status: "invite_link",
        workspaceName: workspace.name,
        inviteUrl: signupInviteUrl,
        message: `${emailLower} has not signed up on IBF yet. Share the invite link below so they can join after signing up.`,
      });
    }

    const { error: memberErr } = await supabase
      .from("workspace_members")
      .upsert(
        {
          workspace_id: workspace.id,
          user_id: targetProfile.id,
          role: parsed.data.role,
        },
        { onConflict: "workspace_id,user_id" },
      );

    if (memberErr) {
      return NextResponse.json(
        { error: "Only the workspace owner can add members directly." },
        { status: 403 },
      );
    }

    return NextResponse.json({
      status: "added",
      workspaceName: workspace.name,
      memberName: targetProfile.name || emailLower,
      message: `${targetProfile.name || emailLower} has been added to ${workspace.name}.`,
    });
  } catch (err: unknown) {
    return apiError(err, "POST /api/workspace/invite");
  }
}
