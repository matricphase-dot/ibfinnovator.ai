import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Lock, Sparkles } from "lucide-react";
import { supabasePublic } from "@/lib/supabase/public";
import { createClient } from "@/lib/supabase/server";
import { MARKETING_ORIGIN } from "@/lib/auth/domain";
import { parsePortfolioEnvelope } from "@/lib/portfolio";
import {
  PublicPortfolioView,
  type PublicProfileRecord,
} from "@/components/ibf/portfolio/public-portfolio-view";

export const dynamic = "force-dynamic";

interface PortfolioProps {
  params: Promise<{ username: string }>;
}

async function getPortfolioData(username: string): Promise<PublicProfileRecord | null> {
  const cleanUsername = decodeURIComponent(username).replace(/^@/, "").trim().toLowerCase();
  const { data: profile } = await supabasePublic
    .from("profiles")
    .select(
      "id, name, full_name, username, role, avatar_url, bio, headline, links, portfolio_urls, skills, interests, startup_name, startup_stage, education, is_published, company, availability, goals, industry, is_cofounder",
    )
    .ilike("username", cleanUsername)
    .maybeSingle();

  return (profile as PublicProfileRecord | null) ?? null;
}

export async function generateMetadata({ params }: PortfolioProps): Promise<Metadata> {
  const { username } = await params;
  const profile = await getPortfolioData(username);
  if (!profile) return { title: "Portfolio Not Found · IBF" };

  const displayName = profile.full_name || profile.name || profile.username;
  const title = `${displayName} (@${profile.username}) · Portfolio`;
  const description =
    profile.headline ||
    profile.bio ||
    `Explore the work, startup projects, and pitch deck of ${displayName} on Innovators.`;

  return {
    title,
    description: description.slice(0, 160),
    openGraph: {
      title,
      description: description.slice(0, 160),
      type: "profile",
      images: profile.avatar_url ? [{ url: profile.avatar_url }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: description.slice(0, 160),
    },
  };
}

export default async function PortfolioPage({ params }: PortfolioProps) {
  const { username } = await params;
  const profile = await getPortfolioData(username);

  if (!profile) {
    notFound();
  }

  let isOwner = false;
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    isOwner = Boolean(user?.id && user.id === profile.id);
  } catch {
    // Public anonymous visitor
  }

  const isDraft = profile.is_published === false;

  if (isDraft && !isOwner) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between">
        <header className="w-full max-w-3xl mx-auto px-6 py-6 flex items-center justify-between">
          <a href={MARKETING_ORIGIN} className="flex items-center gap-2 group">
            <span className="w-8 h-8 rounded-lg bg-cyan-600 grid place-items-center text-white font-bold text-xs">
              <Sparkles size={15} />
            </span>
            <span className="font-bold text-sm tracking-tight text-slate-900">
              innovators.ai
            </span>
          </a>
        </header>

        <main className="max-w-md mx-auto px-6 py-16 text-center">
          <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 border border-slate-200 text-slate-600 grid place-items-center mx-auto mb-4">
              <Lock size={22} />
            </div>
            <h1 className="text-xl font-bold text-slate-900">Portfolio is private</h1>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              <span className="font-mono text-cyan-700">@{profile.username}</span>{" "}
              hasn&apos;t published their public portfolio yet.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2.5">
              <a href={`${MARKETING_ORIGIN}/projects`} className="btn btn-primary text-xs">
                Explore Projects
              </a>
              <Link href="/profile/edit" className="btn btn-secondary text-xs">
                Edit Your Portfolio
              </Link>
            </div>
          </div>
        </main>

        <footer className="w-full max-w-3xl mx-auto px-6 py-6 text-center text-xs text-slate-500 border-t border-slate-200">
          Powered by innovators.ai · Founder & Builder Network
        </footer>
      </div>
    );
  }

  const envelope = parsePortfolioEnvelope(profile.links, {
    portfolioUrls: profile.portfolio_urls,
    company: profile.company,
    startupName: profile.startup_name,
    startupStage: profile.startup_stage,
    headline: profile.headline,
    bio: profile.bio,
    availability: profile.availability,
    industry: profile.industry,
    goals: profile.goals,
    isCofounder: profile.is_cofounder,
  });

  return (
    <PublicPortfolioView
      profile={profile}
      envelope={envelope}
      isOwner={isOwner}
    />
  );
}
