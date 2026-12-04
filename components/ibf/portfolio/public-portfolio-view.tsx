"use client";

import React from "react";
import Link from "next/link";
import {
  Award,
  Briefcase,
  Building2,
  Calendar,
  Compass,
  ExternalLink,
  FolderGit2,
  Globe,
  GraduationCap,
  Lock,
  Mail,
  MapPin,
  Pencil,
  Presentation,
  Sparkles,
  Target,
} from "lucide-react";
import { MARKETING_ORIGIN } from "@/lib/auth/domain";
import { isSafeHttpsUrl } from "@/lib/security/url";
import type { PortfolioEnvelope, PortfolioThemeId } from "@/lib/portfolio";
import { PublishPortfolioButton } from "./publish-portfolio-button";
import { PitchDeckPresenter } from "./pitch-deck-presenter";

export interface PublicProfileRecord {
  id: string;
  name?: string | null;
  full_name?: string | null;
  username: string;
  role?: string | null;
  avatar_url?: string | null;
  headline?: string | null;
  bio?: string | null;
  skills?: string[] | null;
  interests?: string[] | null;
  startup_name?: string | null;
  startup_stage?: string | null;
  company?: string | null;
  education?: string | null;
  availability?: string | null;
  industry?: string | null;
  goals?: string | null;
  is_cofounder?: boolean | null;
  is_published?: boolean | null;
  portfolio_urls?: string[] | null;
  links?: unknown;
}

const PORTFOLIO_THEME_TOKENS: Record<
  PortfolioThemeId,
  {
    pageBg: string;
    cardBg: string;
    surfaceBg: string;
    border: string;
    heading: string;
    body: string;
    muted: string;
    accentText: string;
    accentBadge: string;
    primaryBtn: string;
    secondaryBtn: string;
    isSerif: boolean;
  }
> = {
  editorial: {
    pageBg: "bg-[#F5F1EA] text-[#1A1816]",
    cardBg: "bg-[#FDFBF7]",
    surfaceBg: "bg-[#EBE5DA]",
    border: "border-[#E0D8C8]",
    heading: "text-[#1A1816]",
    body: "text-[#322D28]",
    muted: "text-[#6B655B]",
    accentText: "text-[#C4553B]",
    accentBadge: "bg-[#C4553B]/10 border-[#C4553B]/30 text-[#A8442E]",
    primaryBtn: "bg-[#C4553B] hover:bg-[#A8442E] text-[#F5F1EA]",
    secondaryBtn: "bg-[#FDFBF7] border-[#E0D8C8] text-[#1A1816] hover:bg-[#EBE5DA]",
    isSerif: true,
  },
  slate: {
    pageBg: "bg-slate-50 text-slate-900",
    cardBg: "bg-white",
    surfaceBg: "bg-slate-100",
    border: "border-slate-200",
    heading: "text-slate-900",
    body: "text-slate-700",
    muted: "text-slate-500",
    accentText: "text-cyan-700",
    accentBadge: "bg-cyan-50 border-cyan-200 text-cyan-800",
    primaryBtn: "bg-cyan-600 hover:bg-cyan-700 text-white",
    secondaryBtn: "bg-white border-slate-200 text-slate-800 hover:bg-slate-50",
    isSerif: false,
  },
  forest: {
    pageBg: "bg-[#F4F7F5] text-[#152019]",
    cardBg: "bg-white",
    surfaceBg: "bg-[#E8EFEA]",
    border: "border-[#D2DFD6]",
    heading: "text-[#152019]",
    body: "text-[#2A3930]",
    muted: "text-[#576B5F]",
    accentText: "text-[#2E5A44]",
    accentBadge: "bg-[#2E5A44]/10 border-[#2E5A44]/25 text-[#254A37]",
    primaryBtn: "bg-[#2E5A44] hover:bg-[#234735] text-white",
    secondaryBtn: "bg-white border-[#D2DFD6] text-[#152019] hover:bg-[#E8EFEA]",
    isSerif: true,
  },
  obsidian: {
    pageBg: "bg-[#090E1A] text-slate-100",
    cardBg: "bg-[#0F172A]",
    surfaceBg: "bg-[#172236]",
    border: "border-slate-800",
    heading: "text-white",
    body: "text-slate-300",
    muted: "text-slate-400",
    accentText: "text-cyan-300",
    accentBadge: "bg-cyan-500/15 border-cyan-400/30 text-cyan-300",
    primaryBtn: "bg-cyan-400 hover:bg-cyan-300 text-slate-950",
    secondaryBtn: "bg-[#172236] border-slate-700 text-slate-200 hover:bg-slate-800",
    isSerif: false,
  },
};

export function PublicPortfolioView({
  profile,
  envelope,
  isOwner,
  isPreview = false,
}: {
  profile: PublicProfileRecord;
  envelope: PortfolioEnvelope;
  isOwner: boolean;
  isPreview?: boolean;
}) {
  const { portfolio, pitchDeck, links: envelopeLinks } = envelope;
  const theme = PORTFOLIO_THEME_TOKENS[portfolio.theme] || PORTFOLIO_THEME_TOKENS.editorial;
  const isDraft = profile.is_published === false;
  const displayName = profile.full_name || profile.name || profile.username;
  const isFounder = String(profile.role || "").toLowerCase() === "founder";
  const startupName = profile.startup_name || profile.company;
  const roleLabel =
    portfolio.customRoleTitle ||
    (isFounder ? "Founder & Operator" : "Student & Builder");

  const existingUrls = new Set(envelopeLinks.map((l) => l.url));
  const extraUrls = (Array.isArray(profile.portfolio_urls) ? profile.portfolio_urls : [])
    .filter((u): u is string => typeof u === "string" && isSafeHttpsUrl(u) && !existingUrls.has(u))
    .map((u) => {
      try {
        return { title: new URL(u).hostname.replace(/^www\./, ""), url: u, category: "Link" };
      } catch {
        return { title: "Portfolio Link", url: u, category: "Link" };
      }
    });
  const bioLinks = [...envelopeLinks, ...extraUrls];

  const socialItems = [
    { label: "Website", url: portfolio.socials.website, icon: Globe },
    { label: "GitHub", url: portfolio.socials.github, icon: FolderGit2 },
    { label: "LinkedIn", url: portfolio.socials.linkedin, icon: Briefcase },
    { label: "X / Twitter", url: portfolio.socials.twitter, icon: ExternalLink },
    { label: "Demo Reel", url: portfolio.socials.youtube, icon: Presentation },
    { label: "Book Call", url: portfolio.socials.calendly, icon: Calendar },
  ].filter((item) => item.url && isSafeHttpsUrl(item.url));

  const skills = Array.isArray(profile.skills) ? profile.skills.filter(Boolean) : [];
  const interests = Array.isArray(profile.interests) ? profile.interests.filter(Boolean) : [];
  const visibleSlides = pitchDeck.slides.filter((s) => !s.hidden);
  const canShowDeck =
    pitchDeck.enabled &&
    visibleSlides.length > 0 &&
    portfolio.showPitchDeckOnPortfolio &&
    (pitchDeck.isPublic || isOwner);

  const headingFont = theme.isSerif ? "font-[var(--font-display)]" : "font-sans";

  return (
    <div className={`min-h-screen flex flex-col justify-between overflow-x-clip ${theme.pageBg}`}>
      {/* Owner Draft Banner */}
      {!isPreview && isDraft && isOwner && (
        <div className="w-full bg-amber-50 border-b border-amber-200 px-4 py-2.5 text-amber-950">
          <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-medium">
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

      {/* Top Navigation */}
      {!isPreview && (
        <header className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-5 flex items-center justify-between gap-3">
          <a href={MARKETING_ORIGIN} className="flex items-center gap-2 group">
            <span className={`w-8 h-8 rounded-lg grid place-items-center text-xs font-bold ${theme.primaryBtn}`}>
              <Sparkles size={15} />
            </span>
            <span className={`font-bold text-sm tracking-tight ${theme.heading}`}>
              innovators.ai
            </span>
          </a>

          <div className="flex items-center gap-2">
            {canShowDeck && (
              <Link
                href={`/@${profile.username}/deck`}
                className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition ${theme.secondaryBtn}`}
              >
                <Presentation size={13} />
                Pitch Deck
              </Link>
            )}
            {isOwner ? (
              <Link
                href="/profile/edit"
                className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-1.5 rounded-lg transition ${theme.primaryBtn}`}
              >
                <Pencil size={12} />
                Edit Portfolio
              </Link>
            ) : (
              <a
                href={`${MARKETING_ORIGIN}/auth/signup`}
                className={`text-xs font-semibold px-3.5 py-1.5 rounded-lg border transition ${theme.secondaryBtn}`}
              >
                Build your portfolio
              </a>
            )}
          </div>
        </header>
      )}

      {/* Main Content */}
      <main className={`w-full max-w-5xl mx-auto px-4 sm:px-6 ${isPreview ? "py-4" : "py-6 md:py-10"} flex-1 space-y-6`}>
        {/* HERO SECTION */}
        <section className={`rounded-3xl border p-6 sm:p-8 md:p-10 ${theme.cardBg} ${theme.border}`}>
          <div className="flex flex-col md:flex-row md:items-start gap-6">
            {/* Avatar */}
            <div className="relative shrink-0">
              <div className={`w-24 h-24 rounded-2xl border overflow-hidden grid place-items-center text-2xl font-black ${theme.surfaceBg} ${theme.border}`}>
                {profile.avatar_url && isSafeHttpsUrl(profile.avatar_url) ? (
                  <img
                    src={profile.avatar_url}
                    alt={displayName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className={theme.heading}>{displayName.slice(0, 2).toUpperCase()}</span>
                )}
              </div>
              <span
                className={`absolute -bottom-2 -right-2 p-1.5 rounded-xl border shadow-xs ${theme.cardBg} ${theme.border} ${theme.accentText}`}
                title={isFounder ? "Startup Founder" : "Builder"}
              >
                {isFounder ? <Building2 size={14} /> : <GraduationCap size={14} />}
              </span>
            </div>

            {/* Identity & Narrative */}
            <div className="flex-1 min-w-0 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`px-2.5 py-1 rounded-full border text-[11px] font-semibold ${theme.accentBadge}`}>
                  {roleLabel}
                  {startupName ? ` · ${startupName}` : ""}
                </span>
                {portfolio.availabilityStatus && (
                  <span className={`px-2.5 py-1 rounded-full border text-[11px] font-medium ${theme.surfaceBg} ${theme.border} ${theme.body}`}>
                    {portfolio.availabilityStatus}
                  </span>
                )}
                {(portfolio.isCofounder || profile.is_cofounder) && (
                  <span className="px-2.5 py-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 text-[11px] font-semibold">
                    Open to Co-Founding
                  </span>
                )}
              </div>

              <div>
                <h1
                  className={`text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight not-italic ${headingFont} ${theme.heading}`}
                  style={{ overflowWrap: "anywhere" }}
                >
                  {displayName}
                </h1>
                <div className={`flex flex-wrap items-center gap-x-4 gap-y-1 mt-1.5 text-xs ${theme.muted}`}>
                  <span className={`font-mono font-semibold ${theme.accentText}`}>
                    @{profile.username}
                  </span>
                  {(portfolio.location || portfolio.timezone) && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin size={12} />
                      {[portfolio.location, portfolio.timezone].filter(Boolean).join(" · ")}
                    </span>
                  )}
                  {portfolio.industry && (
                    <span className="inline-flex items-center gap-1">
                      <Compass size={12} />
                      {portfolio.industry}
                    </span>
                  )}
                </div>
              </div>

              {profile.headline && (
                <p className={`text-base sm:text-lg font-medium leading-relaxed ${theme.heading}`}>
                  {profile.headline}
                </p>
              )}

              {profile.bio && (
                <p className={`text-sm leading-relaxed max-w-3xl whitespace-pre-line ${theme.body}`}>
                  {profile.bio}
                </p>
              )}

              {/* Social & Contact Pills */}
              {(socialItems.length > 0 || portfolio.socials.email) && (
                <div className="flex flex-wrap gap-2 pt-2">
                  {socialItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <a
                        key={item.label}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition ${theme.secondaryBtn}`}
                      >
                        <Icon size={13} />
                        {item.label}
                      </a>
                    );
                  })}
                  {portfolio.socials.email && (
                    <a
                      href={`mailto:${portfolio.socials.email}`}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${theme.primaryBtn}`}
                    >
                      <Mail size={13} />
                      Contact
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Highlight Metrics Bar */}
          {portfolio.metrics.length > 0 && (
            <div className={`grid grid-cols-2 sm:grid-cols-4 gap-3 mt-7 pt-6 border-t ${theme.border}`}>
              {portfolio.metrics.map((m) => (
                <div key={m.id} className={`rounded-2xl border p-4 ${theme.surfaceBg} ${theme.border}`}>
                  <p className={`text-[10px] font-mono uppercase tracking-wider ${theme.muted}`}>
                    {m.label}
                  </p>
                  <p className={`text-lg sm:text-xl font-bold mt-1 ${theme.heading}`}>
                    {m.value}
                  </p>
                  {m.context && (
                    <p className={`text-[11px] mt-0.5 truncate ${theme.muted}`}>{m.context}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* VENTURE / FOCUS SNAPSHOT */}
        {(profile.startup_stage || profile.education || portfolio.goals || profile.goals) && (
          <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {profile.startup_stage && (
              <div className={`rounded-2xl border p-5 ${theme.cardBg} ${theme.border}`}>
                <p className={`text-[10px] font-mono uppercase tracking-wider ${theme.muted}`}>
                  Venture Stage
                </p>
                <p className={`text-sm font-bold mt-1.5 ${theme.heading}`}>
                  {profile.startup_stage}
                </p>
                {startupName && (
                  <p className={`text-xs mt-1 ${theme.muted}`}>{startupName}</p>
                )}
              </div>
            )}
            {profile.education && (
              <div className={`rounded-2xl border p-5 ${theme.cardBg} ${theme.border}`}>
                <p className={`text-[10px] font-mono uppercase tracking-wider ${theme.muted}`}>
                  Education
                </p>
                <p className={`text-sm font-bold mt-1.5 ${theme.heading}`}>
                  {profile.education}
                </p>
              </div>
            )}
            {(portfolio.goals || profile.goals) && (
              <div
                className={`rounded-2xl border p-5 ${theme.cardBg} ${theme.border} ${
                  !profile.startup_stage && !profile.education
                    ? "md:col-span-3"
                    : !profile.startup_stage || !profile.education
                      ? "md:col-span-2"
                      : ""
                }`}
              >
                <p className={`text-[10px] font-mono uppercase tracking-wider flex items-center gap-1.5 ${theme.muted}`}>
                  <Target size={12} className={theme.accentText} />
                  Current Focus & What I&apos;m Looking For
                </p>
                <p className={`text-sm mt-1.5 leading-relaxed ${theme.body}`}>
                  {portfolio.goals || profile.goals}
                </p>
              </div>
            )}
          </section>
        )}

        {/* FEATURED PROJECTS & CASE STUDIES */}
        {portfolio.projects.length > 0 && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-[10px] font-mono uppercase tracking-[0.16em] font-semibold ${theme.accentText}`}>
                  Selected Work
                </p>
                <h2 className={`text-xl sm:text-2xl font-bold not-italic ${headingFont} ${theme.heading}`}>
                  Projects & Case Studies
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {portfolio.projects.map((proj) => (
                <article
                  key={proj.id}
                  className={`rounded-2xl border p-6 flex flex-col justify-between gap-4 min-w-0 ${theme.cardBg} ${theme.border}`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className={`text-base sm:text-lg font-bold not-italic truncate ${theme.heading}`}>
                          {proj.title}
                        </h3>
                        {proj.role && (
                          <p className={`text-xs font-medium mt-0.5 ${theme.muted}`}>
                            {proj.role}
                          </p>
                        )}
                      </div>
                      <span className={`shrink-0 px-2.5 py-0.5 rounded-full border text-[10px] font-mono font-semibold ${theme.accentBadge}`}>
                        {proj.status}
                      </span>
                    </div>

                    {proj.summary && (
                      <p className={`text-sm leading-relaxed ${theme.body}`}>
                        {proj.summary}
                      </p>
                    )}

                    {proj.impact && (
                      <div className={`rounded-xl border p-3 text-xs ${theme.surfaceBg} ${theme.border}`}>
                        <span className={`font-mono uppercase text-[9px] font-bold block ${theme.accentText}`}>
                          Outcome / Impact
                        </span>
                        <p className={`mt-0.5 font-medium ${theme.heading}`}>{proj.impact}</p>
                      </div>
                    )}
                  </div>

                  <div className="space-y-3 pt-2">
                    {proj.techStack.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {proj.techStack.map((tech) => (
                          <span
                            key={tech}
                            className={`px-2 py-0.5 rounded-md border text-[11px] font-medium ${theme.surfaceBg} ${theme.border} ${theme.body}`}
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    )}

                    {(proj.liveUrl || proj.repoUrl) && (
                      <div className={`flex flex-wrap gap-2 pt-2 border-t ${theme.border}`}>
                        {proj.liveUrl && isSafeHttpsUrl(proj.liveUrl) && (
                          <a
                            href={proj.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition ${theme.primaryBtn}`}
                          >
                            Live Product
                            <ExternalLink size={12} />
                          </a>
                        )}
                        {proj.repoUrl && isSafeHttpsUrl(proj.repoUrl) && (
                          <a
                            href={proj.repoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition ${theme.secondaryBtn}`}
                          >
                            <FolderGit2 size={12} />
                            Repository
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* INTERACTIVE PITCH DECK SECTION */}
        {canShowDeck && (
          <section className={`rounded-3xl border p-6 sm:p-8 space-y-5 ${theme.cardBg} ${theme.border}`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className={`text-[10px] font-mono uppercase tracking-[0.16em] font-semibold ${theme.accentText}`}>
                  Investor Pitch Deck
                </p>
                <h2 className={`text-xl sm:text-2xl font-bold not-italic ${headingFont} ${theme.heading}`}>
                  {pitchDeck.companyName || `${displayName}'s Venture Deck`}
                </h2>
                {pitchDeck.tagline && (
                  <p className={`text-xs sm:text-sm mt-1 ${theme.muted}`}>{pitchDeck.tagline}</p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {pitchDeck.round && (
                  <span className={`px-3 py-1 rounded-full border text-xs font-mono font-semibold ${theme.accentBadge}`}>
                    {pitchDeck.round}
                    {pitchDeck.askAmount ? ` · ${pitchDeck.askAmount}` : ""}
                  </span>
                )}
              </div>
            </div>

            <PitchDeckPresenter
              deck={pitchDeck}
              username={profile.username}
              ownerName={displayName}
              isOwner={isOwner}
              embedded
            />
          </section>
        )}

        {/* EXPERIENCE & EDUCATION + SKILLS / ACHIEVEMENTS */}
        {(portfolio.experiences.length > 0 ||
          skills.length > 0 ||
          interests.length > 0 ||
          portfolio.achievements.length > 0) && (
          <section className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-6">
            {/* Experience & Education */}
            {portfolio.experiences.length > 0 && (
              <div className={`rounded-3xl border p-6 sm:p-7 space-y-4 ${theme.cardBg} ${theme.border}`}>
                <div>
                  <p className={`text-[10px] font-mono uppercase tracking-[0.16em] font-semibold ${theme.accentText}`}>
                    Background
                  </p>
                  <h2 className={`text-xl font-bold not-italic ${headingFont} ${theme.heading}`}>
                    Experience & Education
                  </h2>
                </div>

                <div className="space-y-4">
                  {portfolio.experiences.map((exp) => (
                    <div
                      key={exp.id}
                      className={`rounded-2xl border p-4 space-y-1.5 ${theme.surfaceBg} ${theme.border}`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className={`px-2 py-0.5 rounded-md border text-[10px] font-mono uppercase font-semibold ${theme.accentBadge}`}>
                          {exp.kind}
                        </span>
                        {exp.period && (
                          <span className={`text-xs font-mono ${theme.muted}`}>{exp.period}</span>
                        )}
                      </div>
                      <h3 className={`text-sm sm:text-base font-bold not-italic ${theme.heading}`}>
                        {exp.roleOrDegree || exp.organization}
                      </h3>
                      <p className={`text-xs font-medium ${theme.muted}`}>
                        {exp.organization}
                        {exp.location ? ` · ${exp.location}` : ""}
                      </p>
                      {exp.highlights && (
                        <p className={`text-xs sm:text-sm leading-relaxed pt-1 ${theme.body}`}>
                          {exp.highlights}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Skills, Interests & Achievements */}
            <div className={`space-y-6 ${portfolio.experiences.length === 0 ? "lg:col-span-2" : ""}`}>
              {(skills.length > 0 || interests.length > 0) && (
                <div className={`rounded-3xl border p-6 space-y-5 ${theme.cardBg} ${theme.border}`}>
                  {skills.length > 0 && (
                    <div>
                      <p className={`text-[10px] font-mono uppercase tracking-[0.16em] font-semibold mb-3 ${theme.accentText}`}>
                        Core Competencies
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {skills.map((skill) => (
                          <span
                            key={skill}
                            className={`px-2.5 py-1 rounded-lg border text-xs font-medium ${theme.accentBadge}`}
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {interests.length > 0 && (
                    <div>
                      <p className={`text-[10px] font-mono uppercase tracking-[0.16em] font-semibold mb-3 ${theme.muted}`}>
                        Areas of Interest
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {interests.map((item) => (
                          <span
                            key={item}
                            className={`px-2.5 py-1 rounded-lg border text-xs font-medium ${theme.surfaceBg} ${theme.border} ${theme.body}`}
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {portfolio.achievements.length > 0 && (
                <div className={`rounded-3xl border p-6 space-y-3 ${theme.cardBg} ${theme.border}`}>
                  <p className={`text-[10px] font-mono uppercase tracking-[0.16em] font-semibold flex items-center gap-1.5 ${theme.accentText}`}>
                    <Award size={13} />
                    Achievements & Recognition
                  </p>
                  <div className="space-y-2.5">
                    {portfolio.achievements.map((ach) => (
                      <div
                        key={ach.id}
                        className={`rounded-xl border p-3.5 flex items-start justify-between gap-3 ${theme.surfaceBg} ${theme.border}`}
                      >
                        <div className="min-w-0">
                          <p className={`text-sm font-semibold ${theme.heading}`}>{ach.title}</p>
                          <p className={`text-xs mt-0.5 ${theme.muted}`}>
                            {[ach.issuer, ach.year].filter(Boolean).join(" · ")}
                          </p>
                        </div>
                        {ach.url && isSafeHttpsUrl(ach.url) && (
                          <a
                            href={ach.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`shrink-0 p-1.5 rounded-lg border ${theme.secondaryBtn}`}
                            aria-label={`Verify ${ach.title}`}
                          >
                            <ExternalLink size={13} />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* LINK-IN-BIO STACK */}
        {bioLinks.length > 0 && (
          <section className={`rounded-3xl border p-6 sm:p-7 space-y-4 ${theme.cardBg} ${theme.border}`}>
            <div>
              <p className={`text-[10px] font-mono uppercase tracking-[0.16em] font-semibold ${theme.accentText}`}>
                Curated Links
              </p>
              <h2 className={`text-xl font-bold not-italic ${headingFont} ${theme.heading}`}>
                Resources & Links
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {bioLinks.map((link, idx) => (
                <a
                  key={`${link.url}-${idx}`}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`p-4 rounded-2xl border flex items-center justify-between gap-3 transition group ${theme.surfaceBg} ${theme.border} hover:opacity-90`}
                >
                  <div className="min-w-0">
                    {link.category && (
                      <span className={`text-[10px] font-mono uppercase tracking-wider block ${theme.accentText}`}>
                        {link.category}
                      </span>
                    )}
                    <span className={`text-sm font-semibold truncate block ${theme.heading}`}>
                      {link.title || link.url}
                    </span>
                  </div>
                  <ExternalLink size={15} className={`shrink-0 ${theme.muted}`} />
                </a>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Footer */}
      {!isPreview && (
        <footer className={`w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 text-center text-xs border-t ${theme.border} ${theme.muted}`}>
          Powered by{" "}
          <a
            href={MARKETING_ORIGIN}
            className={`font-semibold hover:underline ${theme.heading}`}
          >
            innovators.ai
          </a>{" "}
          · Founder & Builder Network
        </footer>
      )}
    </div>
  );
}
