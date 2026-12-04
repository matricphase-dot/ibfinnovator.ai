import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Lock, Pencil, Sparkles } from "lucide-react";
import { supabasePublic } from "@/lib/supabase/public";
import { createClient } from "@/lib/supabase/server";
import { MARKETING_ORIGIN } from "@/lib/auth/domain";
import { parsePortfolioEnvelope } from "@/lib/portfolio";
import { PitchDeckPresenter } from "@/components/ibf/portfolio/pitch-deck-presenter";

export const dynamic = "force-dynamic";

interface DeckPageProps {
  params: Promise<{ username: string }>;
}

async function getDeckProfile(username: string) {
  const cleanUsername = decodeURIComponent(username).replace(/^@/, "").trim().toLowerCase();
  const { data: profile } = await supabasePublic
    .from("profiles")
    .select(
      "id, name, full_name, username, role, avatar_url, headline, bio, links, portfolio_urls, startup_name, startup_stage, company, is_published, availability, goals, industry, is_cofounder",
    )
    .ilike("username", cleanUsername)
    .maybeSingle();

  return profile;
}

export async function generateMetadata({ params }: DeckPageProps): Promise<Metadata> {
  const { username } = await params;
  const profile = await getDeckProfile(username);
  if (!profile) return { title: "Pitch Deck Not Found · IBF" };

  const displayName = profile.full_name || profile.name || profile.username;
  const envelope = parsePortfolioEnvelope(profile.links, {
    company: profile.company,
    startupName: profile.startup_name,
    startupStage: profile.startup_stage,
    headline: profile.headline,
  });

  const deckName = envelope.pitchDeck.companyName || displayName;
  const title = `${deckName} · Pitch Deck (@${profile.username})`;
  const description =
    envelope.pitchDeck.tagline ||
    profile.headline ||
    `View ${deckName}'s interactive pitch deck on Innovators.`;

  return {
    title,
    description: description.slice(0, 160),
    openGraph: {
      title,
      description: description.slice(0, 160),
      type: "website",
    },
  };
}

export default async function PublicPitchDeckPage({ params }: DeckPageProps) {
  const { username } = await params;
  const profile = await getDeckProfile(username);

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
    // Public visitor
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

  const deck = envelope.pitchDeck;
  const displayName = profile.full_name || profile.name || profile.username || "Founder";
  const isAccessible =
    profile.is_published !== false && deck.enabled && deck.isPublic;

  if (!isAccessible && !isOwner) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between">
        <header className="w-full max-w-4xl mx-auto px-6 py-6 flex items-center justify-between">
          <a href={MARKETING_ORIGIN} className="flex items-center gap-2">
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
            <h1 className="text-xl font-bold text-slate-900">Pitch deck is private</h1>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              <span className="font-mono text-cyan-700">@{profile.username}</span>{" "}
              hasn&apos;t made this pitch deck public yet.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2.5">
              <Link href={`/@${profile.username}`} className="btn btn-primary text-xs">
                View Portfolio
              </Link>
              <Link href="/pitch-deck" className="btn btn-secondary text-xs">
                Build Your Deck
              </Link>
            </div>
          </div>
        </main>

        <footer className="w-full max-w-4xl mx-auto px-6 py-6 text-center text-xs text-slate-500 border-t border-slate-200">
          Powered by innovators.ai · Founder & Builder Network
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between">
      {!isAccessible && isOwner && (
        <div className="print:hidden w-full bg-amber-50 border-b border-amber-200 px-4 py-2.5">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-amber-900 font-medium">
              <Lock size={14} className="text-amber-700 shrink-0" />
              <span>
                <strong>Private Preview</strong> — Publish your portfolio &amp; enable Public Deck in the Pitch Deck Builder so investors can view this URL.
              </span>
            </div>
            <Link
              href="/pitch-deck"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-amber-300 text-xs font-semibold text-amber-900 hover:bg-amber-100"
            >
              <Pencil size={12} />
              Back to Pitch Deck Builder
            </Link>
          </div>
        </div>
      )}

      <main className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 md:py-8 flex-1">
        <PitchDeckPresenter
          deck={deck}
          username={profile.username || username}
          ownerName={displayName}
          isOwner={isOwner}
        />
      </main>

      <footer className="print:hidden w-full max-w-6xl mx-auto px-6 py-5 text-center text-xs text-slate-500 border-t border-slate-200">
        Powered by{" "}
        <a href={MARKETING_ORIGIN} className="text-slate-700 hover:text-cyan-700 font-medium">
          innovators.ai
        </a>{" "}
        · Investor Pitch Deck Viewer
      </footer>
    </div>
  );
}
