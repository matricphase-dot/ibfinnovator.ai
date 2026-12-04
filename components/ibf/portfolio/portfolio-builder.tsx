"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import AppShell from "@/components/AppShell";
import FileUploader from "@/components/FileUploader";
import { useWorkspace } from "@/components/ibf/layout/workspace-context";
import { MARKETING_ORIGIN, getSigninUrl } from "@/lib/auth/domain";
import { isSafeHttpsUrl } from "@/lib/security/url";
import {
  AVAILABILITY_OPTIONS,
  computePortfolioCompleteness,
  defaultPitchDeckData,
  defaultPortfolioDetails,
  parsePortfolioEnvelope,
  PORTFOLIO_THEMES,
  type BioLink,
  type PitchDeckData,
  type PortfolioAchievement,
  type PortfolioDetails,
  type PortfolioEnvelope,
  type PortfolioExperience,
  type PortfolioMetric,
  type PortfolioProject,
  type PortfolioThemeId,
} from "@/lib/portfolio";
import {
  ArrowDown,
  ArrowUp,
  Award,
  Briefcase,
  CheckCircle2,
  Copy,
  Eye,
  FolderKanban,
  Globe,
  Import,
  Layers,
  Link2,
  Loader2,
  Monitor,
  Plus,
  Presentation,
  Save,
  Smartphone,
  Sparkles,
  Trash2,
  UserCheck,
  X,
} from "lucide-react";
import { PitchDeckEditor } from "./pitch-deck-editor";
import { PublicPortfolioView } from "./public-portfolio-view";

type StudioMode = "portfolio" | "pitch-deck";
type PortfolioSection = "identity" | "projects" | "experience" | "links";

export interface SandboxWorkspaceProject {
  id: string;
  name: string;
  domain?: string | null;
  stage?: string | null;
  description?: string | null;
}

export interface PortfolioBuilderStudioProps {
  initialMode?: StudioMode;
  workspaceProjects?: SandboxWorkspaceProject[];
  sandboxInitialProfile?: Record<string, any>;
  isSandbox?: boolean;
}

function uid(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function ConnectedPortfolioBuilderStudio({
  initialMode,
}: {
  initialMode: StudioMode;
}) {
  const { projects: workspaceProjects } = useWorkspace();
  return (
    <PortfolioBuilderStudio
      initialMode={initialMode}
      workspaceProjects={workspaceProjects}
    />
  );
}

export function PortfolioBuilder({
  initialMode = "portfolio",
}: {
  initialMode?: StudioMode;
}) {
  return (
    <AppShell
      breadcrumbs={[
        {
          label: initialMode === "pitch-deck" ? "Pitch Deck Builder" : "Portfolio Builder",
        },
      ]}
    >
      <ConnectedPortfolioBuilderStudio initialMode={initialMode} />
    </AppShell>
  );
}

export function PortfolioBuilderStudio({
  initialMode = "portfolio",
  workspaceProjects = [],
  sandboxInitialProfile,
  isSandbox = false,
}: PortfolioBuilderStudioProps) {
  const searchParams = useSearchParams();

  const [mode, setMode] = useState<StudioMode>(initialMode);
  const [section, setSection] = useState<PortfolioSection>("identity");
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("desktop");
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [userId, setUserId] = useState("");

  // Core profile columns
  const [role, setRole] = useState("STUDENT");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [headline, setHeadline] = useState("");
  const [bio, setBio] = useState("");
  const [startupName, setStartupName] = useState("");
  const [startupStage, setStartupStage] = useState("");
  const [education, setEducation] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [interests, setInterests] = useState<string[]>([]);
  const [isPublished, setIsPublished] = useState(false);

  // Rich v2 envelope state
  const [links, setLinks] = useState<BioLink[]>([]);
  const [portfolio, setPortfolio] = useState<PortfolioDetails>(defaultPortfolioDetails);
  const [pitchDeck, setPitchDeck] = useState<PitchDeckData>(defaultPitchDeckData);

  // Quick input helpers
  const [skillInput, setSkillInput] = useState("");
  const [interestInput, setInterestInput] = useState("");
  const [newLinkTitle, setNewLinkTitle] = useState("");
  const [newLinkUrl, setNewLinkUrl] = useState("");
  const [newLinkCategory, setNewLinkCategory] = useState("Product");
  const [showAvatarUpload, setShowAvatarUpload] = useState(false);

  useEffect(() => {
    const tabParam = searchParams?.get("tab");
    if (tabParam === "pitch-deck") setMode("pitch-deck");
    else if (tabParam === "portfolio") setMode("portfolio");
  }, [searchParams]);

  useEffect(() => {
    if (isSandbox && sandboxInitialProfile) {
      const data = sandboxInitialProfile;
      setUserId(data.id || "sandbox-user");
      setRole(String(data.role || "FOUNDER").toUpperCase());
      setAvatarUrl(data.avatar_url || "");
      setFullName(data.full_name || data.name || "");
      setUsername(data.username || "");
      setHeadline(data.headline || "");
      setBio(data.bio || "");
      setStartupName(data.startup_name || data.company || "");
      setStartupStage(data.startup_stage || "");
      setEducation(data.education || data.college || "");
      setSkills(Array.isArray(data.skills) ? data.skills.filter(Boolean) : []);
      setInterests(Array.isArray(data.interests) ? data.interests.filter(Boolean) : []);
      setIsPublished(Boolean(data.is_published));

      const parsed = parsePortfolioEnvelope(data.links, {
        portfolioUrls: data.portfolio_urls,
        company: data.company,
        startupName: data.startup_name,
        startupStage: data.startup_stage,
        headline: data.headline,
        bio: data.bio,
        availability: data.availability,
        industry: data.industry,
        goals: data.goals,
        isCofounder: data.is_cofounder,
      });
      setLinks(parsed.links);
      setPortfolio(parsed.portfolio);
      setPitchDeck(parsed.pitchDeck);
      setLoading(false);
      return;
    }

    fetch("/api/profile", { cache: "no-store" })
      .then(async (res) => {
        if (res.status === 401) {
          window.location.assign(
            getSigninUrl(initialMode === "pitch-deck" ? "/pitch-deck" : "/profile/edit"),
          );
          return null;
        }
        if (!res.ok) throw new Error("Failed to load profile");
        return res.json();
      })
      .then((data) => {
        if (!data) return;
        setUserId(data.id || "");
        setRole(String(data.role || "STUDENT").toUpperCase());
        setAvatarUrl(data.avatar_url || "");
        setFullName(data.full_name || data.name || "");
        setUsername(data.username || "");
        setHeadline(data.headline || "");
        setBio(data.bio || "");
        setStartupName(data.startup_name || data.company || "");
        setStartupStage(data.startup_stage || "");
        setEducation(data.education || data.college || "");
        setSkills(Array.isArray(data.skills) ? data.skills.filter(Boolean) : []);
        setInterests(Array.isArray(data.interests) ? data.interests.filter(Boolean) : []);
        setIsPublished(Boolean(data.is_published));

        const parsed = parsePortfolioEnvelope(data.links, {
          portfolioUrls: data.portfolio_urls,
          company: data.company,
          startupName: data.startup_name,
          startupStage: data.startup_stage,
          headline: data.headline,
          bio: data.bio,
          availability: data.availability,
          industry: data.industry,
          goals: data.goals,
          isCofounder: data.is_cofounder,
          linkedinUrl: data.linkedin_url,
          githubUrl: data.github_url,
          location: data.location,
          timezone: data.timezone,
        });

        setLinks(parsed.links);
        setPortfolio(parsed.portfolio);
        setPitchDeck(parsed.pitchDeck);
      })
      .catch(() => toast.error("Could not load portfolio builder"))
      .finally(() => setLoading(false));
  }, [initialMode, isSandbox, sandboxInitialProfile]);

  const envelope: PortfolioEnvelope = useMemo(
    () => ({
      version: 2,
      links,
      portfolio,
      pitchDeck,
    }),
    [links, portfolio, pitchDeck],
  );

  const completeness = useMemo(
    () =>
      computePortfolioCompleteness({
        fullName,
        username,
        headline,
        bio,
        skillsCount: skills.length,
        linksCount: links.length,
        envelope,
      }),
    [fullName, username, headline, bio, skills.length, links.length, envelope],
  );

  function addTag(
    raw: string,
    current: string[],
    setter: (next: string[]) => void,
    clear: () => void,
  ) {
    const items = raw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (items.length === 0) return;
    const merged = [...current];
    for (const item of items) {
      if (!merged.some((m) => m.toLowerCase() === item.toLowerCase())) {
        merged.push(item);
      }
    }
    setter(merged.slice(0, 30));
    clear();
  }

  function addBioLink() {
    const title = newLinkTitle.trim();
    const url = newLinkUrl.trim();
    if (!title) return toast.error("Enter a link title");
    if (!isSafeHttpsUrl(url)) return toast.error("Link URL must start with https://");
    setLinks((prev) => [
      ...prev,
      { title, url, category: newLinkCategory || undefined },
    ]);
    setNewLinkTitle("");
    setNewLinkUrl("");
  }

  function moveItem<T>(arr: T[], idx: number, delta: -1 | 1): T[] {
    const target = idx + delta;
    if (target < 0 || target >= arr.length) return arr;
    const next = [...arr];
    const [item] = next.splice(idx, 1);
    next.splice(target, 0, item);
    return next;
  }

  function importWorkspaceProject(wp: {
    id: string;
    name: string;
    domain?: string | null;
    stage?: string | null;
    description?: string | null;
  }) {
    if (portfolio.projects.some((p) => p.title.toLowerCase() === wp.name.toLowerCase())) {
      toast.error(`"${wp.name}" is already in your portfolio`);
      return;
    }
    const statusMap: Record<string, PortfolioProject["status"]> = {
      BUILDING: "MVP",
      MVP: "MVP",
      BETA: "Beta",
      LIVE: "Live",
      LAUNCHED: "Live",
    };
    const nextProject: PortfolioProject = {
      id: uid("proj"),
      title: wp.name,
      role: role === "FOUNDER" ? "Founder" : "Builder",
      status: statusMap[String(wp.stage || "").toUpperCase()] || "MVP",
      summary: wp.description?.trim() || `${wp.name} workspace build`,
      impact: wp.domain ? `Sector: ${wp.domain}` : "",
      techStack: wp.domain ? [wp.domain] : [],
      liveUrl: "",
      repoUrl: "",
      featured: true,
    };
    setPortfolio((prev) => ({
      ...prev,
      projects: [nextProject, ...prev.projects].slice(0, 12),
    }));
    toast.success(`Imported "${wp.name}"`);
  }

  function validateBeforeSave(): string | null {
    if (fullName.trim().length > 0 && fullName.trim().length < 2) {
      return "Display Name must be at least 2 characters";
    }
    if (username && !/^[a-z0-9_]{3,30}$/.test(username)) {
      return "Handle must be 3–30 lowercase letters, numbers, or underscores";
    }
    if (avatarUrl.trim() && !isSafeHttpsUrl(avatarUrl.trim())) {
      return "Avatar URL must start with https://";
    }
    for (const [key, val] of Object.entries(portfolio.socials)) {
      if (key === "email") continue;
      if (val.trim() && !isSafeHttpsUrl(val.trim())) {
        return `${key} URL must start with https://`;
      }
    }
    for (const link of links) {
      if (!link.title.trim() || !isSafeHttpsUrl(link.url.trim())) {
        return `Invalid bio link "${link.title || link.url}": use https:// URLs`;
      }
    }
    for (const proj of portfolio.projects) {
      if (!proj.title.trim()) return "Every project needs a title";
      if (proj.liveUrl?.trim() && !isSafeHttpsUrl(proj.liveUrl.trim())) {
        return `Project "${proj.title}" Live URL must start with https://`;
      }
      if (proj.repoUrl?.trim() && !isSafeHttpsUrl(proj.repoUrl.trim())) {
        return `Project "${proj.title}" Repo URL must start with https://`;
      }
    }
    for (const ach of portfolio.achievements) {
      if (!ach.title.trim()) return "Every achievement needs a title";
      if (ach.url?.trim() && !isSafeHttpsUrl(ach.url.trim())) {
        return `Achievement "${ach.title}" URL must start with https://`;
      }
    }
    if (pitchDeck.externalDeckUrl.trim() && !isSafeHttpsUrl(pitchDeck.externalDeckUrl.trim())) {
      return "External Deck PDF URL must start with https://";
    }
    if (pitchDeck.demoVideoUrl.trim() && !isSafeHttpsUrl(pitchDeck.demoVideoUrl.trim())) {
      return "Demo Video URL must start with https://";
    }
    for (const slide of pitchDeck.slides) {
      if (!slide.title.trim()) return "Every pitch deck slide needs a headline";
      if (slide.ctaUrl?.trim() && !isSafeHttpsUrl(slide.ctaUrl.trim())) {
        return `Slide "${slide.title}" CTA URL must start with https://`;
      }
    }
    return null;
  }

  async function handleSave(e?: React.FormEvent) {
    e?.preventDefault();
    const validationError = validateBeforeSave();
    if (validationError) {
      toast.error(validationError);
      return;
    }

    setSaving(true);
    try {
      const cleanName = fullName.trim();
      const sanitizedEnvelope: PortfolioEnvelope = {
        version: 2,
        links: links.map((l) => ({
          title: l.title.trim(),
          url: l.url.trim(),
          ...(l.category ? { category: l.category.trim() } : {}),
        })),
        portfolio: {
          ...portfolio,
          metrics: portfolio.metrics
            .filter((m) => m.label.trim() && m.value.trim())
            .map((m) => ({
              ...m,
              label: m.label.trim(),
              value: m.value.trim(),
              context: m.context?.trim() || undefined,
            })),
          projects: portfolio.projects.map((p) => ({
            ...p,
            title: p.title.trim(),
            role: p.role.trim(),
            summary: p.summary.trim(),
            impact: p.impact?.trim() || undefined,
            liveUrl: p.liveUrl?.trim() || undefined,
            repoUrl: p.repoUrl?.trim() || undefined,
            techStack: p.techStack.map((t) => t.trim()).filter(Boolean),
          })),
          experiences: portfolio.experiences
            .filter((exp) => exp.organization.trim() || exp.roleOrDegree.trim())
            .map((exp) => ({
              ...exp,
              organization: exp.organization.trim() || exp.roleOrDegree.trim(),
              roleOrDegree: exp.roleOrDegree.trim(),
              period: exp.period.trim(),
              location: exp.location?.trim() || undefined,
              highlights: exp.highlights?.trim() || undefined,
            })),
          achievements: portfolio.achievements.map((a) => ({
            ...a,
            title: a.title.trim(),
            issuer: a.issuer.trim(),
            year: a.year.trim(),
            url: a.url?.trim() || undefined,
          })),
        },
        pitchDeck: {
          ...pitchDeck,
          slides: pitchDeck.slides.map((s) => ({
            ...s,
            kicker: s.kicker.trim(),
            title: s.title.trim(),
            subtitle: s.subtitle.trim(),
            bullets: s.bullets.map((b) => b.trim()).filter(Boolean),
            metrics: s.metrics
              .filter((m) => m.label.trim() && m.value.trim())
              .map((m) => ({
                label: m.label.trim(),
                value: m.value.trim(),
                note: m.note?.trim() || undefined,
              })),
            callout: s.callout?.trim() || undefined,
            ctaLabel: s.ctaLabel?.trim() || undefined,
            ctaUrl: s.ctaUrl?.trim() || undefined,
            notes: s.notes?.trim() || undefined,
          })),
        },
      };

      if (isSandbox) {
        try {
          window.localStorage.setItem(
            "ibf_dev_studio_sandbox",
            JSON.stringify({
              full_name: cleanName,
              username: username.trim().toLowerCase(),
              avatar_url: avatarUrl.trim(),
              headline: headline.trim(),
              bio: bio.trim(),
              startup_name: startupName.trim(),
              startup_stage: startupStage.trim(),
              education: education.trim(),
              skills,
              interests,
              is_published: isPublished,
              links: sanitizedEnvelope,
            }),
          );
        } catch {
          // Ignore storage error
        }
        toast.success("Saved in local dev sandbox (sign in to save to Supabase)");
        return;
      }

      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cleanName.length >= 2 ? cleanName : undefined,
          full_name: cleanName.length >= 2 ? cleanName : null,
          username: username.trim().toLowerCase() || undefined,
          avatar_url: avatarUrl.trim() || null,
          headline: headline.trim() || null,
          bio: bio.trim() || null,
          startup_name: startupName.trim() || null,
          startup_stage: startupStage.trim() || null,
          company: startupName.trim() || null,
          education: education.trim() || null,
          availability: portfolio.availabilityStatus.trim() || null,
          goals: portfolio.goals.trim() || null,
          is_cofounder: portfolio.isCofounder,
          skills: skills.slice(0, 30),
          interests: interests.slice(0, 30),
          portfolio_urls: sanitizedEnvelope.links.map((l) => l.url),
          links: sanitizedEnvelope,
          is_published: isPublished,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const fieldMsg =
          data?.error?.fieldErrors && typeof data.error.fieldErrors === "object"
            ? Object.values(data.error.fieldErrors).flat()[0]
            : null;
        toast.error(
          typeof data.error === "string"
            ? data.error
            : typeof fieldMsg === "string"
              ? fieldMsg
              : "Failed to save changes",
        );
        return;
      }

      if (data.username) setUsername(data.username);
      setIsPublished(Boolean(data.is_published));
      toast.success(
        mode === "pitch-deck"
          ? "Pitch deck & portfolio saved!"
          : data.is_published
            ? "Portfolio saved and published live!"
            : "Portfolio saved as private draft",
      );
    } catch {
      toast.error("Network error saving changes");
    } finally {
      setSaving(false);
    }
  }

  const publicUrl = username ? `${MARKETING_ORIGIN}/@${username}` : "";
  const publicDeckUrl = username ? `${MARKETING_ORIGIN}/@${username}/deck` : "";
  const isFounder = role === "FOUNDER" || role === "SUPER_ADMIN";

  if (loading) {
    return (
      <div className="min-h-[60vh] grid place-items-center">
        <Loader2 className="animate-spin text-cyan-600" />
      </div>
    );
  }

  const previewProfile = {
    id: userId || "preview",
    name: fullName,
    full_name: fullName,
    username: username || "username",
    role,
    avatar_url: avatarUrl || null,
    headline,
    bio,
    skills,
    interests,
    startup_name: startupName,
    startup_stage: startupStage,
    company: startupName,
    education,
    availability: portfolio.availabilityStatus,
    industry: portfolio.industry,
    goals: portfolio.goals,
    is_cofounder: portfolio.isCofounder,
    is_published: isPublished,
    portfolio_urls: links.map((l) => l.url),
  };

  return (
    <>
      <div className="max-w-[1440px] mx-auto p-4 sm:p-6 md:p-8 space-y-6">
        {/* STUDIO TOP HEADER */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <p className="text-[11px] font-mono uppercase tracking-[0.16em] text-cyan-700 font-semibold">
                  Founder & Builder Studio
                </p>
                <span
                  className={`font-mono text-[10px] px-2 py-0.5 rounded-full border font-semibold ${
                    isPublished
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-amber-50 text-amber-700 border-amber-200"
                  }`}
                >
                  {isPublished ? "Published Live" : "Private Draft"}
                </span>
              </div>
              <h1 className="text-2xl font-bold text-slate-900">
                {mode === "pitch-deck"
                  ? "Investor Pitch Deck Builder"
                  : "Public Portfolio Builder"}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {username && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      const target = mode === "pitch-deck" ? publicDeckUrl : publicUrl;
                      void navigator.clipboard.writeText(target);
                      toast.success(
                        mode === "pitch-deck"
                          ? "Pitch deck URL copied"
                          : "Portfolio URL copied",
                      );
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <Copy size={14} />
                    {mode === "pitch-deck" ? "Copy Deck URL" : "Copy Link"}
                  </button>
                  <a
                    href={mode === "pitch-deck" ? `/@${username}/deck` : `/@${username}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    <Eye size={14} />
                    {mode === "pitch-deck"
                      ? "View Deck"
                      : isPublished
                        ? "View Live Page"
                        : "Preview Draft"}
                  </a>
                </>
              )}
              <button
                type="button"
                onClick={() => handleSave()}
                disabled={saving}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-600 text-white text-xs sm:text-sm font-semibold hover:bg-cyan-700 disabled:opacity-50"
              >
                {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                Save All Changes
              </button>
            </div>
          </div>

          {/* Mode Tabs + Completeness Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-200">
            <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200">
              <button
                type="button"
                onClick={() => setMode("portfolio")}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition ${
                  mode === "portfolio"
                    ? "bg-white text-cyan-800 shadow-2xs border border-slate-200"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Layers size={14} />
                Portfolio Builder
              </button>
              <button
                type="button"
                onClick={() => setMode("pitch-deck")}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition ${
                  mode === "pitch-deck"
                    ? "bg-white text-cyan-800 shadow-2xs border border-slate-200"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Presentation size={14} />
                Pitch Deck Builder
                <span className="px-1.5 py-0.5 rounded bg-cyan-50 text-cyan-700 font-mono text-[10px]">
                  {pitchDeck.slides.length}
                </span>
              </button>
            </div>

            <div className="flex items-center gap-3 min-w-[220px]">
              <div className="flex-1">
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span className="font-semibold text-slate-700">Studio Completeness</span>
                  <span className="font-mono font-bold text-cyan-700">{completeness.score}%</span>
                </div>
                <div className="h-1.5 w-40 sm:w-48 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-cyan-600 transition-all duration-300"
                    style={{ width: `${completeness.score}%` }}
                  />
                </div>
              </div>
              {completeness.missing[0] && (
                <span className="hidden md:inline-block text-[11px] text-slate-500">
                  Next: <strong className="text-slate-700">{completeness.missing[0]}</strong>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* MODE 1: PORTFOLIO BUILDER */}
        {mode === "portfolio" ? (
          <div className="grid xl:grid-cols-[1.08fr_0.92fr] gap-6 items-start">
            {/* LEFT EDITOR */}
            <form
              onSubmit={handleSave}
              className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-6 shadow-xs"
            >
              {/* Sub-section Tabs */}
              <div className="flex flex-wrap gap-1.5 border-b border-slate-200 pb-4">
                {(
                  [
                    { id: "identity", label: "Identity & Theme", icon: UserCheck },
                    { id: "projects", label: "Projects & Metrics", icon: FolderKanban },
                    { id: "experience", label: "Experience & Proof", icon: Briefcase },
                    { id: "links", label: "Socials & Links", icon: Link2 },
                  ] as const
                ).map((tab) => {
                  const Icon = tab.icon;
                  const active = section === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSection(tab.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition border ${
                        active
                          ? "bg-cyan-50 text-cyan-800 border-cyan-200"
                          : "bg-slate-50 text-slate-600 border-transparent hover:bg-slate-100 hover:text-slate-900"
                      }`}
                    >
                      <Icon size={14} />
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* SECTION 1: IDENTITY & THEME */}
              {section === "identity" && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="flex items-center gap-3">
                      <Globe size={18} className="text-cyan-600 shrink-0" />
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          Publish public portfolio
                        </p>
                        <p className="text-xs text-slate-500">
                          {publicUrl
                            ? `Accessible at ${publicUrl}`
                            : "Set a handle below to enable /@username"}
                        </p>
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={isPublished}
                      onChange={(e) => setIsPublished(e.target.checked)}
                      aria-label="Publish public portfolio"
                      className="h-4 w-4 accent-cyan-600"
                    />
                  </div>

                  {/* Avatar Row */}
                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-cyan-600 border border-cyan-200 overflow-hidden grid place-items-center text-white font-bold text-sm">
                          {avatarUrl && isSafeHttpsUrl(avatarUrl) ? (
                            <img src={avatarUrl} alt="" className="w-full h-full object-cover" />
                          ) : (
                            (fullName || username || "IB").slice(0, 2).toUpperCase()
                          )}
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-slate-900">Profile Avatar</p>
                          <p className="text-[11px] text-slate-500">
                            Upload an image or paste an https:// avatar URL
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowAvatarUpload((v) => !v)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        {showAvatarUpload ? "Hide Uploader" : "Upload Photo"}
                      </button>
                    </div>
                    {showAvatarUpload && userId && (
                      <FileUploader
                        bucket="avatars"
                        folderKey={userId}
                        label="Upload portrait (PNG, JPG, WebP)"
                        onUploaded={(files) => {
                          if (files[0]?.url) {
                            setAvatarUrl(files[0].url);
                            setShowAvatarUpload(false);
                            toast.success("Avatar uploaded — click Save to persist");
                          }
                        }}
                      />
                    )}
                    <input
                      value={avatarUrl}
                      onChange={(e) => setAvatarUrl(e.target.value)}
                      placeholder="https://... (optional direct image URL)"
                      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-mono text-slate-900"
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <label className="block">
                      <span className="text-xs font-semibold text-slate-700">Display Name</span>
                      <input
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900"
                        placeholder="Your full name"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-semibold text-slate-700">
                        Handle (/@username)
                      </span>
                      <input
                        value={username}
                        onChange={(e) =>
                          setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))
                        }
                        className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono text-slate-900"
                        placeholder="jatin_patel"
                      />
                    </label>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <label className="block">
                      <span className="text-xs font-semibold text-slate-700">
                        Custom Role Title
                      </span>
                      <input
                        value={portfolio.customRoleTitle}
                        onChange={(e) =>
                          setPortfolio((p) => ({ ...p, customRoleTitle: e.target.value }))
                        }
                        className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900"
                        placeholder={
                          isFounder ? "Founder & Product Architect" : "Full-Stack AI Builder"
                        }
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-semibold text-slate-700">Industry / Focus</span>
                      <input
                        value={portfolio.industry}
                        onChange={(e) =>
                          setPortfolio((p) => ({ ...p, industry: e.target.value }))
                        }
                        className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900"
                        placeholder="Developer Tools, Climate, FinTech..."
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className="text-xs font-semibold text-slate-700">One-Line Headline</span>
                    <input
                      value={headline}
                      onChange={(e) => setHeadline(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900"
                      placeholder="Building autonomous workflows for early-stage engineering teams"
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs font-semibold text-slate-700">Extended Bio</span>
                    <textarea
                      rows={4}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900"
                      placeholder="Share your background, what you've shipped, and what drives your current work..."
                    />
                  </label>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <label className="block">
                      <span className="text-xs font-semibold text-slate-700">Location</span>
                      <input
                        value={portfolio.location}
                        onChange={(e) =>
                          setPortfolio((p) => ({ ...p, location: e.target.value }))
                        }
                        className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900"
                        placeholder="Bengaluru, India"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-semibold text-slate-700">Timezone</span>
                      <input
                        value={portfolio.timezone}
                        onChange={(e) =>
                          setPortfolio((p) => ({ ...p, timezone: e.target.value }))
                        }
                        className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900"
                        placeholder="IST (UTC+5:30)"
                      />
                    </label>
                  </div>

                  {/* Availability + Co-founder */}
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-700">
                        Availability & Collaboration Status
                      </span>
                      <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={portfolio.isCofounder}
                          onChange={(e) =>
                            setPortfolio((p) => ({ ...p, isCofounder: e.target.checked }))
                          }
                          className="h-4 w-4 accent-cyan-600"
                        />
                        Open to Co-Founding
                      </label>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {AVAILABILITY_OPTIONS.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() =>
                            setPortfolio((p) => ({ ...p, availabilityStatus: opt }))
                          }
                          className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium transition ${
                            portfolio.availabilityStatus === opt
                              ? "bg-cyan-50 border-cyan-400 text-cyan-800"
                              : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                    <input
                      value={portfolio.availabilityStatus}
                      onChange={(e) =>
                        setPortfolio((p) => ({ ...p, availabilityStatus: e.target.value }))
                      }
                      placeholder="Custom availability badge..."
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900"
                    />
                  </div>

                  {/* Venture & Education */}
                  <div className="grid sm:grid-cols-3 gap-4">
                    <label className="block">
                      <span className="text-xs font-semibold text-slate-700">
                        Startup / Organization
                      </span>
                      <input
                        value={startupName}
                        onChange={(e) => setStartupName(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900"
                        placeholder="Acme AI"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-semibold text-slate-700">Venture Stage</span>
                      <input
                        value={startupStage}
                        onChange={(e) => setStartupStage(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900"
                        placeholder="Pre-Seed · Live Beta"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-semibold text-slate-700">
                        Education / University
                      </span>
                      <input
                        value={education}
                        onChange={(e) => setEducation(e.target.value)}
                        className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900"
                        placeholder="B.Tech CS, IIT..."
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className="text-xs font-semibold text-slate-700">
                      Current Focus & What You&apos;re Looking For
                    </span>
                    <textarea
                      rows={2}
                      value={portfolio.goals}
                      onChange={(e) =>
                        setPortfolio((p) => ({ ...p, goals: e.target.value }))
                      }
                      className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900"
                      placeholder="Looking for design partners, a founding GTM lead, or pre-seed angels..."
                    />
                  </label>

                  {/* Portfolio Theme Selector */}
                  <div className="space-y-2.5 pt-2 border-t border-slate-200">
                    <span className="text-xs font-semibold text-slate-700 block">
                      Public Portfolio Theme
                    </span>
                    <div className="grid sm:grid-cols-2 gap-3">
                      {PORTFOLIO_THEMES.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() =>
                            setPortfolio((p) => ({ ...p, theme: t.id as PortfolioThemeId }))
                          }
                          className={`text-left p-3 rounded-xl border transition ${
                            portfolio.theme === t.id
                              ? "border-cyan-500 ring-2 ring-cyan-500/20 bg-cyan-50/40"
                              : "border-slate-200 hover:border-slate-300 bg-white"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className="w-5 h-5 rounded-md border border-slate-300 shrink-0"
                              style={{ backgroundColor: t.swatch }}
                            />
                            <span className="text-xs font-bold text-slate-900">{t.name}</span>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-1">{t.description}</p>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 2: PROJECTS & METRICS */}
              {section === "projects" && (
                <div className="space-y-6">
                  {/* Traction / Proof Metrics */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">
                          Highlight Metrics ({portfolio.metrics.length}/6)
                        </h3>
                        <p className="text-xs text-slate-500">
                          Show verified numbers (users, revenue, commits, awards, latency).
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={portfolio.metrics.length >= 6}
                        onClick={() =>
                          setPortfolio((p) => ({
                            ...p,
                            metrics: [
                              ...p.metrics,
                              { id: uid("m"), label: "", value: "", context: "" },
                            ],
                          }))
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 disabled:opacity-40"
                      >
                        <Plus size={13} />
                        Add Metric
                      </button>
                    </div>

                    {portfolio.metrics.length === 0 ? (
                      <p className="text-xs text-slate-500 p-4 rounded-xl border border-dashed border-slate-300">
                        No highlight metrics yet. Add up to 6 stat tiles for your portfolio header.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {portfolio.metrics.map((m, idx) => (
                          <div
                            key={m.id}
                            className="grid sm:grid-cols-[1fr_0.9fr_1fr_auto] gap-2 items-center p-2.5 rounded-xl bg-slate-50 border border-slate-200"
                          >
                            <input
                              value={m.label}
                              placeholder="Label (e.g. Active Teams)"
                              onChange={(e) => {
                                const next = [...portfolio.metrics];
                                next[idx] = { ...m, label: e.target.value };
                                setPortfolio((p) => ({ ...p, metrics: next }));
                              }}
                              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                            />
                            <input
                              value={m.value}
                              placeholder="Value (e.g. 140+)"
                              onChange={(e) => {
                                const next = [...portfolio.metrics];
                                next[idx] = { ...m, value: e.target.value };
                                setPortfolio((p) => ({ ...p, metrics: next }));
                              }}
                              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-900"
                            />
                            <input
                              value={m.context || ""}
                              placeholder="Context (e.g. Q4 Beta)"
                              onChange={(e) => {
                                const next = [...portfolio.metrics];
                                next[idx] = { ...m, context: e.target.value };
                                setPortfolio((p) => ({ ...p, metrics: next }));
                              }}
                              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setPortfolio((p) => ({
                                  ...p,
                                  metrics: p.metrics.filter((_, i) => i !== idx),
                                }))
                              }
                              className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-600"
                              aria-label="Remove metric"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Featured Projects */}
                  <div className="space-y-3 pt-4 border-t border-slate-200">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">
                          Featured Projects & Case Studies ({portfolio.projects.length}/12)
                        </h3>
                        <p className="text-xs text-slate-500">
                          Showcase your products, research, or open-source builds.
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={portfolio.projects.length >= 12}
                        onClick={() =>
                          setPortfolio((p) => ({
                            ...p,
                            projects: [
                              ...p.projects,
                              {
                                id: uid("proj"),
                                title: "",
                                role: isFounder ? "Founder" : "Creator",
                                status: "Live",
                                summary: "",
                                impact: "",
                                techStack: [],
                                liveUrl: "",
                                repoUrl: "",
                                featured: true,
                              },
                            ],
                          }))
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-semibold disabled:opacity-40"
                      >
                        <Plus size={13} />
                        Add Project
                      </button>
                    </div>

                    {/* Import from IBF Workspace */}
                    {workspaceProjects.length > 0 && (
                      <div className="p-3 rounded-xl bg-cyan-50/50 border border-cyan-200 space-y-2">
                        <p className="text-[11px] font-semibold text-cyan-900 flex items-center gap-1.5">
                          <Import size={13} />
                          Quick Import from your IBF Workspace
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {workspaceProjects.slice(0, 6).map((wp) => (
                            <button
                              key={wp.id}
                              type="button"
                              onClick={() => importWorkspaceProject(wp)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-cyan-200 text-[11px] font-semibold text-cyan-900 hover:bg-cyan-100 transition"
                            >
                              <Plus size={11} />
                              {wp.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="space-y-4">
                      {portfolio.projects.map((proj, idx) => (
                        <div
                          key={proj.id}
                          className="p-4 rounded-2xl border border-slate-200 bg-slate-50/60 space-y-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-mono font-semibold text-cyan-700">
                              Project #{idx + 1}
                            </span>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() =>
                                  setPortfolio((p) => ({
                                    ...p,
                                    projects: moveItem(p.projects, idx, -1),
                                  }))
                                }
                                className="p-1.5 rounded hover:bg-slate-200 text-slate-500 disabled:opacity-30"
                                aria-label="Move project up"
                              >
                                <ArrowUp size={13} />
                              </button>
                              <button
                                type="button"
                                disabled={idx === portfolio.projects.length - 1}
                                onClick={() =>
                                  setPortfolio((p) => ({
                                    ...p,
                                    projects: moveItem(p.projects, idx, 1),
                                  }))
                                }
                                className="p-1.5 rounded hover:bg-slate-200 text-slate-500 disabled:opacity-30"
                                aria-label="Move project down"
                              >
                                <ArrowDown size={13} />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setPortfolio((p) => ({
                                    ...p,
                                    projects: p.projects.filter((_, i) => i !== idx),
                                  }))
                                }
                                className="p-1.5 rounded hover:bg-rose-50 text-rose-600"
                                aria-label="Delete project"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>

                          <div className="grid sm:grid-cols-[1.2fr_1fr_0.8fr] gap-2.5">
                            <input
                              value={proj.title}
                              placeholder="Project title"
                              onChange={(e) => {
                                const next = [...portfolio.projects];
                                next[idx] = { ...proj, title: e.target.value };
                                setPortfolio((p) => ({ ...p, projects: next }));
                              }}
                              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900"
                            />
                            <input
                              value={proj.role}
                              placeholder="Your role"
                              onChange={(e) => {
                                const next = [...portfolio.projects];
                                next[idx] = { ...proj, role: e.target.value };
                                setPortfolio((p) => ({ ...p, projects: next }));
                              }}
                              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900"
                            />
                            <select
                              value={proj.status}
                              onChange={(e) => {
                                const next = [...portfolio.projects];
                                next[idx] = {
                                  ...proj,
                                  status: e.target.value as PortfolioProject["status"],
                                };
                                setPortfolio((p) => ({ ...p, projects: next }));
                              }}
                              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                            >
                              {["Live", "Beta", "MVP", "Open Source", "Concept", "Acquired"].map(
                                (st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ),
                              )}
                            </select>
                          </div>

                          <textarea
                            rows={2}
                            value={proj.summary}
                            placeholder="What problem does it solve and how did you build it?"
                            onChange={(e) => {
                              const next = [...portfolio.projects];
                              next[idx] = { ...proj, summary: e.target.value };
                              setPortfolio((p) => ({ ...p, projects: next }));
                            }}
                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900"
                          />

                          <div className="grid sm:grid-cols-2 gap-2.5">
                            <input
                              value={proj.impact || ""}
                              placeholder="Outcome / traction (e.g. 1,200 weekly active users)"
                              onChange={(e) => {
                                const next = [...portfolio.projects];
                                next[idx] = { ...proj, impact: e.target.value };
                                setPortfolio((p) => ({ ...p, projects: next }));
                              }}
                              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900"
                            />
                            <input
                              value={proj.techStack.join(", ")}
                              placeholder="Tech stack (comma-separated: Next.js, Postgres, AI)"
                              onChange={(e) => {
                                const next = [...portfolio.projects];
                                next[idx] = {
                                  ...proj,
                                  techStack: e.target.value
                                    .split(",")
                                    .map((s) => s.trim())
                                    .filter(Boolean),
                                };
                                setPortfolio((p) => ({ ...p, projects: next }));
                              }}
                              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900"
                            />
                          </div>

                          <div className="grid sm:grid-cols-2 gap-2.5">
                            <input
                              value={proj.liveUrl || ""}
                              placeholder="Live URL (https://...)"
                              onChange={(e) => {
                                const next = [...portfolio.projects];
                                next[idx] = { ...proj, liveUrl: e.target.value };
                                setPortfolio((p) => ({ ...p, projects: next }));
                              }}
                              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-mono text-slate-900"
                            />
                            <input
                              value={proj.repoUrl || ""}
                              placeholder="GitHub / Case Study URL (https://...)"
                              onChange={(e) => {
                                const next = [...portfolio.projects];
                                next[idx] = { ...proj, repoUrl: e.target.value };
                                setPortfolio((p) => ({ ...p, projects: next }));
                              }}
                              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-mono text-slate-900"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 3: EXPERIENCE, SKILLS & ACHIEVEMENTS */}
              {section === "experience" && (
                <div className="space-y-6">
                  {/* Experience & Education */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">
                          Experience & Education ({portfolio.experiences.length}/12)
                        </h3>
                        <p className="text-xs text-slate-500">
                          Roles, founded ventures, internships, and academic degrees.
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={portfolio.experiences.length >= 12}
                        onClick={() =>
                          setPortfolio((p) => ({
                            ...p,
                            experiences: [
                              ...p.experiences,
                              {
                                id: uid("exp"),
                                kind: "work",
                                organization: "",
                                roleOrDegree: "",
                                period: "",
                                location: "",
                                highlights: "",
                              },
                            ],
                          }))
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-semibold disabled:opacity-40"
                      >
                        <Plus size={13} />
                        Add Entry
                      </button>
                    </div>

                    <div className="space-y-3">
                      {portfolio.experiences.map((exp, idx) => (
                        <div
                          key={exp.id}
                          className="p-4 rounded-2xl border border-slate-200 bg-slate-50/60 space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <select
                              value={exp.kind}
                              onChange={(e) => {
                                const next = [...portfolio.experiences];
                                next[idx] = {
                                  ...exp,
                                  kind: e.target.value as PortfolioExperience["kind"],
                                };
                                setPortfolio((p) => ({ ...p, experiences: next }));
                              }}
                              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-800"
                            >
                              <option value="work">Work / Role</option>
                              <option value="venture">Founded Venture</option>
                              <option value="education">Education</option>
                            </select>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() =>
                                  setPortfolio((p) => ({
                                    ...p,
                                    experiences: moveItem(p.experiences, idx, -1),
                                  }))
                                }
                                className="p-1 rounded hover:bg-slate-200 text-slate-500 disabled:opacity-30"
                              >
                                <ArrowUp size={13} />
                              </button>
                              <button
                                type="button"
                                disabled={idx === portfolio.experiences.length - 1}
                                onClick={() =>
                                  setPortfolio((p) => ({
                                    ...p,
                                    experiences: moveItem(p.experiences, idx, 1),
                                  }))
                                }
                                className="p-1 rounded hover:bg-slate-200 text-slate-500 disabled:opacity-30"
                              >
                                <ArrowDown size={13} />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setPortfolio((p) => ({
                                    ...p,
                                    experiences: p.experiences.filter((_, i) => i !== idx),
                                  }))
                                }
                                className="p-1 rounded hover:bg-rose-50 text-rose-600"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>

                          <div className="grid sm:grid-cols-2 gap-2.5">
                            <input
                              value={exp.roleOrDegree}
                              placeholder="Role or Degree (e.g. Software Engineer)"
                              onChange={(e) => {
                                const next = [...portfolio.experiences];
                                next[idx] = { ...exp, roleOrDegree: e.target.value };
                                setPortfolio((p) => ({ ...p, experiences: next }));
                              }}
                              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900"
                            />
                            <input
                              value={exp.organization}
                              placeholder="Company, Startup, or University"
                              onChange={(e) => {
                                const next = [...portfolio.experiences];
                                next[idx] = { ...exp, organization: e.target.value };
                                setPortfolio((p) => ({ ...p, experiences: next }));
                              }}
                              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900"
                            />
                          </div>

                          <div className="grid sm:grid-cols-2 gap-2.5">
                            <input
                              value={exp.period}
                              placeholder="Period (e.g. 2024 – Present)"
                              onChange={(e) => {
                                const next = [...portfolio.experiences];
                                next[idx] = { ...exp, period: e.target.value };
                                setPortfolio((p) => ({ ...p, experiences: next }));
                              }}
                              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900"
                            />
                            <input
                              value={exp.location || ""}
                              placeholder="Location (optional)"
                              onChange={(e) => {
                                const next = [...portfolio.experiences];
                                next[idx] = { ...exp, location: e.target.value };
                                setPortfolio((p) => ({ ...p, experiences: next }));
                              }}
                              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900"
                            />
                          </div>

                          <textarea
                            rows={2}
                            value={exp.highlights || ""}
                            placeholder="Key deliverables, ownership, or honors..."
                            onChange={(e) => {
                              const next = [...portfolio.experiences];
                              next[idx] = { ...exp, highlights: e.target.value };
                              setPortfolio((p) => ({ ...p, experiences: next }));
                            }}
                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Skills & Interests Chips */}
                  <div className="grid sm:grid-cols-2 gap-4 pt-4 border-t border-slate-200">
                    <div className="space-y-2.5">
                      <span className="text-xs font-semibold text-slate-700 block">
                        Skills ({skills.length}/30)
                      </span>
                      <div className="flex gap-1.5">
                        <input
                          value={skillInput}
                          onChange={(e) => setSkillInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              addTag(skillInput, skills, setSkills, () => setSkillInput(""));
                            }
                          }}
                          placeholder="Add skill (press Enter)"
                          className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-900"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            addTag(skillInput, skills, setSkills, () => setSkillInput(""))
                          }
                          className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800"
                        >
                          Add
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {skills.map((skill) => (
                          <span
                            key={skill}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-50 border border-cyan-200 text-cyan-800 text-xs font-medium"
                          >
                            {skill}
                            <button
                              type="button"
                              onClick={() => setSkills((s) => s.filter((x) => x !== skill))}
                              aria-label={`Remove ${skill}`}
                              className="hover:text-rose-600"
                            >
                              <X size={12} />
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <span className="text-xs font-semibold text-slate-700 block">
                        Interests & Domains ({interests.length}/30)
                      </span>
                      <div className="flex gap-1.5">
                        <input
                          value={interestInput}
                          onChange={(e) => setInterestInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              addTag(
                                interestInput,
                                interests,
                                setInterests,
                                () => setInterestInput(""),
                              );
                            }
                          }}
                          placeholder="Add interest (press Enter)"
                          className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-900"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            addTag(
                              interestInput,
                              interests,
                              setInterests,
                              () => setInterestInput(""),
                            )
                          }
                          className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800"
                        >
                          Add
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {interests.map((item) => (
                          <span
                            key={item}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 text-xs font-medium"
                          >
                            {item}
                            <button
                              type="button"
                              onClick={() => setInterests((s) => s.filter((x) => x !== item))}
                              aria-label={`Remove ${item}`}
                              className="hover:text-rose-600"
                            >
                              <X size={12} />
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Achievements & Awards */}
                  <div className="space-y-3 pt-4 border-t border-slate-200">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                        <Award size={15} className="text-cyan-600" />
                        Achievements, Awards & Certifications ({portfolio.achievements.length}/12)
                      </h3>
                      <button
                        type="button"
                        disabled={portfolio.achievements.length >= 12}
                        onClick={() =>
                          setPortfolio((p) => ({
                            ...p,
                            achievements: [
                              ...p.achievements,
                              { id: uid("ach"), title: "", issuer: "", year: "", url: "" },
                            ],
                          }))
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 disabled:opacity-40"
                      >
                        <Plus size={13} />
                        Add Achievement
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      {portfolio.achievements.map((ach, idx) => (
                        <div
                          key={ach.id}
                          className="grid sm:grid-cols-[1.2fr_1fr_0.5fr_1fr_auto] gap-2 items-center p-2.5 rounded-xl bg-slate-50 border border-slate-200"
                        >
                          <input
                            value={ach.title}
                            placeholder="Award or Certificate title"
                            onChange={(e) => {
                              const next = [...portfolio.achievements];
                              next[idx] = { ...ach, title: e.target.value };
                              setPortfolio((p) => ({ ...p, achievements: next }));
                            }}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                          />
                          <input
                            value={ach.issuer}
                            placeholder="Issuer / Event"
                            onChange={(e) => {
                              const next = [...portfolio.achievements];
                              next[idx] = { ...ach, issuer: e.target.value };
                              setPortfolio((p) => ({ ...p, achievements: next }));
                            }}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                          />
                          <input
                            value={ach.year}
                            placeholder="Year"
                            onChange={(e) => {
                              const next = [...portfolio.achievements];
                              next[idx] = { ...ach, year: e.target.value };
                              setPortfolio((p) => ({ ...p, achievements: next }));
                            }}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                          />
                          <input
                            value={ach.url || ""}
                            placeholder="https://proof..."
                            onChange={(e) => {
                              const next = [...portfolio.achievements];
                              next[idx] = { ...ach, url: e.target.value };
                              setPortfolio((p) => ({ ...p, achievements: next }));
                            }}
                            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-mono text-slate-900"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setPortfolio((p) => ({
                                ...p,
                                achievements: p.achievements.filter((_, i) => i !== idx),
                              }))
                            }
                            className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-600"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 4: SOCIALS & LINK-IN-BIO STACK */}
              {section === "links" && (
                <div className="space-y-6">
                  <div className="space-y-3">
                    <h3 className="text-sm font-bold text-slate-900">
                      Social & Contact Channels
                    </h3>
                    <div className="grid sm:grid-cols-2 gap-3">
                      {(
                        [
                          { key: "website", label: "Personal / Company Website", placeholder: "https://..." },
                          { key: "github", label: "GitHub", placeholder: "https://github.com/..." },
                          { key: "linkedin", label: "LinkedIn", placeholder: "https://linkedin.com/in/..." },
                          { key: "twitter", label: "X / Twitter", placeholder: "https://x.com/..." },
                          { key: "youtube", label: "Demo Video / YouTube", placeholder: "https://youtube.com/..." },
                          { key: "calendly", label: "Scheduling / Calendly", placeholder: "https://cal.com/..." },
                        ] as const
                      ).map((field) => (
                        <label key={field.key} className="block">
                          <span className="text-xs font-semibold text-slate-700">
                            {field.label}
                          </span>
                          <input
                            value={portfolio.socials[field.key]}
                            onChange={(e) =>
                              setPortfolio((p) => ({
                                ...p,
                                socials: { ...p.socials, [field.key]: e.target.value },
                              }))
                            }
                            placeholder={field.placeholder}
                            className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono text-slate-900"
                          />
                        </label>
                      ))}
                    </div>
                    <label className="block">
                      <span className="text-xs font-semibold text-slate-700">
                        Public Contact Email (shown as Contact CTA button)
                      </span>
                      <input
                        type="email"
                        value={portfolio.socials.email}
                        onChange={(e) =>
                          setPortfolio((p) => ({
                            ...p,
                            socials: { ...p.socials, email: e.target.value },
                          }))
                        }
                        placeholder="you@domain.com"
                        className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900"
                      />
                    </label>
                  </div>

                  {/* Link-in-Bio Stack */}
                  <div className="pt-4 border-t border-slate-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">
                          Curated Link-in-Bio Stack ({links.length}/20)
                        </h3>
                        <p className="text-xs text-slate-500">
                          Add articles, products, podcasts, or reading links.
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {links.map((link, idx) => (
                        <div
                          key={`${link.url}-${idx}`}
                          className="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 bg-slate-50"
                        >
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              {link.category && (
                                <span className="px-1.5 py-0.5 rounded bg-cyan-50 border border-cyan-200 text-[10px] font-mono text-cyan-800">
                                  {link.category}
                                </span>
                              )}
                              <p className="text-xs font-semibold text-slate-900 truncate">
                                {link.title}
                              </p>
                            </div>
                            <p className="text-[11px] font-mono text-slate-500 truncate mt-0.5">
                              {link.url}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setLinks((prev) => moveItem(prev, idx, -1))}
                            disabled={idx === 0}
                            className="p-1.5 rounded hover:bg-slate-200 text-slate-500 disabled:opacity-30"
                            aria-label="Move link up"
                          >
                            <ArrowUp size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setLinks((prev) => moveItem(prev, idx, 1))}
                            disabled={idx === links.length - 1}
                            className="p-1.5 rounded hover:bg-slate-200 text-slate-500 disabled:opacity-30"
                            aria-label="Move link down"
                          >
                            <ArrowDown size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setLinks((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="p-1.5 rounded hover:bg-rose-50 text-rose-600"
                            aria-label="Remove link"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ))}
                    </div>

                    <div className="grid sm:grid-cols-[0.75fr_1fr_1.3fr_auto] gap-2">
                      <select
                        value={newLinkCategory}
                        onChange={(e) => setNewLinkCategory(e.target.value)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-900"
                      >
                        <option value="Product">Product</option>
                        <option value="Writing">Writing</option>
                        <option value="Social">Social</option>
                        <option value="Resource">Resource</option>
                        <option value="Press">Press</option>
                      </select>
                      <input
                        value={newLinkTitle}
                        onChange={(e) => setNewLinkTitle(e.target.value)}
                        placeholder="Title (e.g. Launch Post)"
                        className="rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900"
                      />
                      <input
                        value={newLinkUrl}
                        onChange={(e) => setNewLinkUrl(e.target.value)}
                        placeholder="https://..."
                        className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono text-slate-900"
                      />
                      <button
                        type="button"
                        onClick={addBioLink}
                        className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg border border-slate-200 bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800"
                      >
                        <Plus size={14} />
                        Add
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setMobilePreviewOpen(true)}
                  className="xl:hidden inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Eye size={14} />
                  Full Preview
                </button>
                <div className="ml-auto">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-cyan-600 text-white text-sm font-semibold hover:bg-cyan-700 disabled:opacity-50"
                  >
                    {saving ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <Save size={16} />
                    )}
                    Save Portfolio
                  </button>
                </div>
              </div>
            </form>

            {/* RIGHT LIVE PORTFOLIO PREVIEW */}
            <div className="hidden xl:block bg-white border border-slate-200 rounded-2xl p-4 shadow-xs sticky top-6 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                  <Sparkles size={13} className="text-cyan-700" />
                  Live Portfolio Preview
                </span>
                <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setPreviewDevice("desktop")}
                    className={`p-1.5 rounded-md text-xs ${
                      previewDevice === "desktop"
                        ? "bg-white text-cyan-700 shadow-2xs"
                        : "text-slate-500"
                    }`}
                    title="Desktop preview"
                  >
                    <Monitor size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewDevice("mobile")}
                    className={`p-1.5 rounded-md text-xs ${
                      previewDevice === "mobile"
                        ? "bg-white text-cyan-700 shadow-2xs"
                        : "text-slate-500"
                    }`}
                    title="Mobile 375px preview"
                  >
                    <Smartphone size={13} />
                  </button>
                </div>
              </div>

              <div className="max-h-[760px] overflow-y-auto rounded-xl border border-slate-200 bg-slate-100 p-2">
                <div
                  className={
                    previewDevice === "mobile"
                      ? "w-[375px] max-w-full mx-auto rounded-2xl overflow-hidden shadow-md border border-slate-300"
                      : "w-full rounded-xl overflow-hidden"
                  }
                >
                  <PublicPortfolioView
                    profile={previewProfile}
                    envelope={envelope}
                    isOwner
                    isPreview
                  />
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* MODE 2: PITCH DECK BUILDER */
          <PitchDeckEditor
            deck={pitchDeck}
            onChange={setPitchDeck}
            username={username}
            showOnPortfolio={portfolio.showPitchDeckOnPortfolio}
            onToggleShowOnPortfolio={(next) =>
              setPortfolio((p) => ({ ...p, showPitchDeckOnPortfolio: next }))
            }
            profileContext={{
              companyName: startupName,
              tagline: headline,
              round: startupStage || "Pre-Seed",
              industry: portfolio.industry,
              goals: portfolio.goals,
              bio,
              fullName,
              skills,
              projects: portfolio.projects,
              contactEmail: portfolio.socials.email,
              website: portfolio.socials.website,
            }}
          />
        )}
      </div>

      {/* Responsive Preview Modal for < xl viewports */}
      {mobilePreviewOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
          onClick={() => setMobilePreviewOpen(false)}
        >
          <div
            className="w-full max-w-4xl max-h-[90vh] bg-white rounded-2xl overflow-hidden flex flex-col shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
              <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-cyan-600" />
                Live Portfolio Preview
              </span>
              <button
                type="button"
                onClick={() => setMobilePreviewOpen(false)}
                className="px-3 py-1 rounded-lg bg-slate-100 text-xs font-semibold text-slate-800"
              >
                Close
              </button>
            </div>
            <div className="overflow-y-auto flex-1">
              <PublicPortfolioView
                profile={previewProfile}
                envelope={envelope}
                isOwner
                isPreview
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
