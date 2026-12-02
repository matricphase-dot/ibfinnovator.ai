import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { supabasePublic } from "@/lib/supabase/public";
import { createClient } from "@/lib/supabase/server";
import { isSafeHttpsUrl } from "@/lib/security/url";
import { MARKETING_ORIGIN } from "@/lib/auth/domain";
import Link from "next/link";
import {
  ExternalLink,
  Sparkles,
  Building2,
  GraduationCap,
  Lock,
  Pencil,
} from "lucide-react";
import { PublishPortfolioButton } from "@/components/ibf/portfolio/publish-portfolio-button";

export const dynamic = "force-dynamic";

interface PortfolioProps {
  params: Promise<{ username: string }>;
}

async function getPortfolioData(username: string) {
  const cleanUsername = decodeURIComponent(username).replace(/^@/, "").trim().toLowerCase();
  const { data: profile } = await supabasePublic
    .from("profiles")
    .select(
      "id, name, full_name, username, role, avatar_url, bio, headline, links, portfolio_urls, skills, startup_name, startup_stage, education, college, is_published, company",
    )
    .ilike("username", cleanUsername)
    .maybeSingle();

  return profile;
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
    `Explore the work, startup projects, and skills of ${displayName} on Innovators.`;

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

  const displayName = profile.full_name || profile.name || profile.username;
  const isFounder = String(profile.role).toLowerCase() === "founder";
  const startupName = profile.startup_name || profile.company;
  const educationText = profile.education || profile.college;

  const rawLinks = Array.isArray(profile.links) ? profile.links : [];
  const validLinks = rawLinks.filter(
    (l: any) => l && typeof l.url === "string" && isSafeHttpsUrl(l.url),
  );
  const existingUrls = new Set(validLinks.map((l: any) => l.url));
  const extraUrls = (Array.isArray(profile.portfolio_urls) ? profile.portfolio_urls : [])
    .filter((u: any) => typeof u === "string" && isSafeHttpsUrl(u) && !existingUrls.has(u))
    .map((u: string) => {
      try {
        return { title: new URL(u).hostname.replace(/^www\./, ""), url: u };
      } catch {
        return { title: "Portfolio Link", url: u };
      }
    });
  const links = [...validLinks, ...extraUrls];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between selection:bg-cyan-200 selection:text-slate-900">
      {/* Owner Draft Preview Banner */}
      {isDraft && isOwner && (
        <div className="w-full bg-amber-50 border-b border-amber-200 px-4 py-2.5">
          <div className="max-w-3xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-amber-900 font-medium">
              <Lock size={14} className="text-amber-700 shrink-0" />
              <span>
                <strong>Draft Preview</strong> — Only you can view this page until you publish it.
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/profile/edit"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-amber-300 text-xs font-semibold text-amber-900 hover:bg-amber-100 transition"
              >
                <Pencil size={12} />
                Back to Builder
              </Link>
              <PublishPortfolioButton />
            </div>
          </div>
        </div>
      )}

      {/* Edge navigation bar */}
      <header className="w-full max-w-3xl mx-auto px-6 py-6 flex items-center justify-between">
        <a href={MARKETING_ORIGIN} className="flex items-center gap-2 group">
          <span className="w-8 h-8 rounded-lg bg-cyan-600 grid place-items-center text-white font-bold text-xs group-hover:bg-cyan-700 transition">
            <Sparkles size={15} />
          </span>
          <span className="font-bold text-sm tracking-tight text-slate-900">
            innovators.ai
          </span>
        </a>
        {isOwner ? (
          <Link
            href="/profile/edit"
            className="text-xs font-semibold px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-slate-700 hover:border-cyan-400 hover:text-cyan-700 transition shadow-2xs"
          >
            Edit portfolio
          </Link>
        ) : (
          <a
            href={`${MARKETING_ORIGIN}/auth/signup`}
            className="text-xs font-semibold px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-slate-700 hover:border-cyan-400 hover:text-cyan-700 transition shadow-2xs"
          >
            Build your portfolio
          </a>
        )}
      </header>

      {/* Main Portfolio Card */}
      <main className="w-full max-w-xl mx-auto px-6 py-8 flex-1 flex flex-col items-center text-center">
        <div className="w-full bg-white border border-slate-200 rounded-3xl p-8 md:p-10 shadow-xs flex flex-col items-center">
          {/* Avatar */}
          <div className="relative mb-5">
            <div className="w-24 h-24 rounded-full border-2 border-cyan-200 p-1 bg-cyan-50">
              {profile.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={displayName}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <div className="w-full h-full rounded-full bg-cyan-600 grid place-items-center text-white text-2xl font-black">
                  {displayName.slice(0, 2).toUpperCase()}
                </div>
              )}
            </div>
            {isFounder ? (
              <span
                className="absolute bottom-0 right-0 p-1.5 rounded-full bg-white border border-cyan-200 text-cyan-700 shadow-xs"
                title="Startup Founder"
              >
                <Building2 size={14} />
              </span>
            ) : (
              <span
                className="absolute bottom-0 right-0 p-1.5 rounded-full bg-white border border-violet-200 text-violet-700 shadow-xs"
                title="Student Builder"
              >
                <GraduationCap size={14} />
              </span>
            )}
          </div>

          {/* Identity */}
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            {displayName}
          </h1>
          <p className="text-sm font-mono font-medium text-cyan-700 mt-1">
            @{profile.username}
          </p>

          {/* Role badge */}
          <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 border border-slate-200 text-slate-700">
            {isFounder ? "Founder & Operator" : "Student & Builder"}
            {startupName && ` · ${startupName}`}
          </div>

          {/* Headline / Bio */}
          {profile.headline && (
            <p className="text-sm font-medium text-slate-800 mt-4 max-w-md leading-relaxed">
              {profile.headline}
            </p>
          )}
          {profile.bio && (
            <p className="text-sm text-slate-600 mt-2 max-w-md leading-relaxed">
              {profile.bio}
            </p>
          )}

          {/* Founder / Student Metadata highlights */}
          {(profile.startup_stage || educationText) && (
            <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
              {profile.startup_stage && (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-left">
                  <span className="text-[10px] uppercase tracking-wider font-mono text-slate-500">
                    Stage
                  </span>
                  <p className="text-xs font-bold text-slate-900 mt-0.5">
                    {profile.startup_stage}
                  </p>
                </div>
              )}
              {educationText && (
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-left">
                  <span className="text-[10px] uppercase tracking-wider font-mono text-slate-500">
                    Education
                  </span>
                  <p className="text-xs font-bold text-slate-900 mt-0.5 truncate">
                    {educationText}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Skills Chips */}
          {Array.isArray(profile.skills) && profile.skills.length > 0 && (
            <div className="w-full mt-6">
              <p className="text-[10px] uppercase tracking-wider font-mono text-slate-500 mb-2">
                Core Competencies
              </p>
              <div className="flex flex-wrap justify-center gap-1.5">
                {profile.skills.map((skill: string) => (
                  <span
                    key={skill}
                    className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-cyan-50 border border-cyan-200 text-cyan-800"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Link-in-Bio Stack */}
          <div className="w-full space-y-2.5 mt-7">
            {links.length > 0 ? (
              links.map((link: any, idx: number) => (
                <a
                  key={`${link.url}-${idx}`}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full p-4 rounded-xl bg-slate-50 border border-slate-200 hover:border-cyan-400 hover:bg-cyan-50/50 transition flex items-center justify-between group"
                >
                  <span className="text-sm font-semibold text-slate-900 group-hover:text-cyan-800 transition truncate pr-2">
                    {link.title || link.url}
                  </span>
                  <ExternalLink
                    size={16}
                    className="text-slate-400 group-hover:text-cyan-700 transition shrink-0"
                  />
                </a>
              ))
            ) : (
              <div className="p-5 rounded-xl border border-dashed border-slate-300 text-xs text-slate-500">
                No public bio links added yet.
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer Colophon */}
      <footer className="w-full max-w-3xl mx-auto px-6 py-6 text-center text-xs text-slate-500 border-t border-slate-200">
        Powered by{" "}
        <a
          href={MARKETING_ORIGIN}
          className="text-slate-700 hover:text-cyan-700 font-medium transition"
        >
          innovators.ai
        </a>{" "}
        · Founder & Builder Network
      </footer>
    </div>
  );
}
