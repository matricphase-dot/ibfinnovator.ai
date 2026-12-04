import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/supabase/server";
import { MARKETING_ORIGIN } from "@/lib/auth/domain";
import {
  safeHttpsUrlNullableSchema,
  safeHttpsUrlSchema,
} from "@/lib/security/url";
import { linksPayloadSchema } from "@/lib/portfolio";
import { z } from "zod";

const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3)
  .max(30)
  .regex(
    /^[a-z0-9_]+$/,
    "Username may contain only lowercase letters, numbers, and underscores",
  );

const update = z.object({
  name: z.string().min(2).optional(),
  full_name: z.string().trim().min(2).max(120).nullable().optional(),
  username: usernameSchema.optional(),
  // ROOT FIX M5: https-only — bare z.string().url() accepts javascript:/data:.
  avatar_url: safeHttpsUrlNullableSchema(),
  headline: z.string().trim().max(240).nullable().optional(),
  bio: z.string().max(2000).nullable().optional(),
  skills: z.array(z.string()).max(30).optional(),
  interests: z.array(z.string()).max(30).optional(),
  portfolio_urls: z.array(safeHttpsUrlSchema()).max(20).optional(),
  links: linksPayloadSchema.optional(),
  availability: z.string().nullable().optional(),
  engagement_preferences: z.array(z.string()).optional(),
  company: z.string().nullable().optional(),
  startup_name: z.string().trim().max(120).nullable().optional(),
  startup_stage: z.string().trim().max(80).nullable().optional(),
  education: z.string().trim().max(160).nullable().optional(),
  goals: z.string().nullable().optional(),
  is_cofounder: z.boolean().optional(),
  is_published: z.boolean().optional(),
  investor_visible: z.boolean().optional(),
  investor_pitch: z.string().max(3000).nullable().optional(),
  email_opt_in: z.boolean().optional(),
});

const profileSelect =
  "id,name,full_name,username,role,avatar_url,headline,bio,links,college,education,education_year,linkedin_url,github_url,timezone,location,skills,proficiency,interests,portfolio_urls,resume_url,availability,engagement_preferences,role_preferences,preferred_role,company,startup_name,startup_stage,goals,past_ventures,industry,is_cofounder,is_published,working_style,values_profile,average_rating,endorsement_count,verification_status,investor_visible,investor_pitch,email_opt_in,onboarding_completed,last_seen_at,created_at,updated_at";

async function purgePortfolioEdgeCache(username: string | null | undefined) {
  const zoneId = process.env.CLOUDFLARE_ZONE_ID?.trim();
  const apiToken = process.env.CLOUDFLARE_API_TOKEN?.trim();
  if (!zoneId || !apiToken || !username) return;

  try {
    await fetch(
      `https://api.cloudflare.com/client/v4/zones/${zoneId}/purge_cache`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          files: [
            `${MARKETING_ORIGIN}/@${username}`,
            `${MARKETING_ORIGIN}/@${username}/deck`,
          ],
        }),
      },
    );
  } catch {
    // Non-blocking edge cache purge
  }
}

export async function GET() {
  try {
    const { supabase, user } = await requireUser();
    // Safely update last_seen_at using user's authenticated context without blocking response
    void Promise.resolve(supabase.rpc("touch_current_profile")).catch(() => {});

    const { data, error } = await supabase
      .from("profiles")
      .select(profileSelect)
      .eq("id", user.id)
      .single();
    if (error) throw error;
    return NextResponse.json({ ...(data as object), email: user.email });
  } catch (e: any) {
    return NextResponse.json(
      {
        error:
          e.message === "PROFILE_NOT_FOUND"
            ? "Profile not found"
            : "Authentication required",
      },
      { status: e.message === "PROFILE_NOT_FOUND" ? 404 : 401 },
    );
  }
}

export async function PATCH(r: Request) {
  try {
    const { supabase, user } = await requireUser();
    const p = update.safeParse(await r.json());
    if (!p.success)
      return NextResponse.json({ error: p.error.flatten() }, { status: 400 });
    if (
      p.data.investor_visible &&
      (!p.data.investor_pitch ||
        p.data.investor_pitch.trim().split(/\s+/).filter(Boolean).length < 50)
    )
      return NextResponse.json(
        { error: "Investor pitch must contain at least 50 words" },
        { status: 400 },
      );
    if (p.data.username) {
      const { data: taken, error: lookupError } = await supabase
        .from("profiles")
        .select("id")
        .eq("username", p.data.username)
        .neq("id", user.id)
        .limit(1)
        .maybeSingle();
      if (lookupError) throw lookupError;
      if (taken)
        return NextResponse.json(
          { error: "Username already taken" },
          { status: 409 },
        );
    }
    const { data, error } = await supabase
      .from("profiles")
      .update({ ...p.data, updated_at: new Date().toISOString() })
      .eq("id", user.id)
      .select(profileSelect)
      .single();
    if (error) {
      if (error.code === "23505")
        return NextResponse.json(
          { error: "Username already taken" },
          { status: 409 },
        );
      throw error;
    }

    const updatedProfile = data as { username?: string | null };
    if (updatedProfile.username) {
      revalidatePath(`/portfolio/${updatedProfile.username}`);
      revalidatePath(`/portfolio/${updatedProfile.username}/deck`);
    }
    revalidatePath("/profile");
    revalidatePath("/profile/edit");
    revalidatePath("/pitch-deck");
    void purgePortfolioEdgeCache(updatedProfile.username);

    return NextResponse.json({ ...(data as object), email: user.email });
  } catch (e: any) {
    return NextResponse.json(
      { error: e.message || "Unable to update profile" },
      { status: e.message === "UNAUTHORIZED" ? 401 : 500 },
    );
  }
}
