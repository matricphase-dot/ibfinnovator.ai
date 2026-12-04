import { z } from "zod";
import { isSafeHttpsUrl, safeHttpsUrlSchema } from "./security/url";

export type PortfolioThemeId = "editorial" | "slate" | "forest" | "obsidian";
export type PitchDeckThemeId = "foundry" | "obsidian" | "cyan" | "forest";

export type PitchSlideType =
  | "cover"
  | "problem"
  | "solution"
  | "product"
  | "market"
  | "traction"
  | "business-model"
  | "gtm"
  | "competition"
  | "team"
  | "financials"
  | "ask"
  | "custom";

export type PitchSlideLayout = "split" | "centered" | "metrics-first" | "comparison";

export interface BioLink {
  title: string;
  url: string;
  icon?: string;
  category?: string;
}

export interface PortfolioSocials {
  website: string;
  github: string;
  linkedin: string;
  twitter: string;
  youtube: string;
  calendly: string;
  email: string;
}

export interface PortfolioMetric {
  id: string;
  label: string;
  value: string;
  context?: string;
}

export interface PortfolioProject {
  id: string;
  title: string;
  role: string;
  status: "Live" | "Beta" | "MVP" | "Open Source" | "Concept" | "Acquired";
  summary: string;
  impact?: string;
  techStack: string[];
  liveUrl?: string;
  repoUrl?: string;
  featured: boolean;
}

export interface PortfolioExperience {
  id: string;
  kind: "work" | "venture" | "education";
  organization: string;
  roleOrDegree: string;
  period: string;
  location?: string;
  highlights?: string;
}

export interface PortfolioAchievement {
  id: string;
  title: string;
  issuer: string;
  year: string;
  url?: string;
}

export interface PortfolioDetails {
  theme: PortfolioThemeId;
  customRoleTitle: string;
  location: string;
  timezone: string;
  availabilityStatus: string;
  industry: string;
  goals: string;
  isCofounder: boolean;
  socials: PortfolioSocials;
  metrics: PortfolioMetric[];
  projects: PortfolioProject[];
  experiences: PortfolioExperience[];
  achievements: PortfolioAchievement[];
  showPitchDeckOnPortfolio: boolean;
}

export interface PitchSlideMetric {
  label: string;
  value: string;
  note?: string;
}

export interface PitchSlide {
  id: string;
  type: PitchSlideType;
  kicker: string;
  title: string;
  subtitle: string;
  bullets: string[];
  metrics: PitchSlideMetric[];
  callout?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  layout: PitchSlideLayout;
  notes?: string;
  hidden?: boolean;
}

export interface PitchDeckData {
  enabled: boolean;
  isPublic: boolean;
  theme: PitchDeckThemeId;
  companyName: string;
  tagline: string;
  round: string;
  askAmount: string;
  valuationOrInstrument: string;
  contactEmail: string;
  externalDeckUrl: string;
  demoVideoUrl: string;
  slides: PitchSlide[];
  updatedAt?: string;
}

export interface PortfolioEnvelope {
  version: 2;
  links: BioLink[];
  portfolio: PortfolioDetails;
  pitchDeck: PitchDeckData;
}

export const PORTFOLIO_THEMES: Array<{
  id: PortfolioThemeId;
  name: string;
  description: string;
  swatch: string;
}> = [
  {
    id: "editorial",
    name: "Editorial Paper",
    description: "Warm foundry cream with terracotta accents and serif display.",
    swatch: "#F5F1EA",
  },
  {
    id: "slate",
    name: "Crisp Slate",
    description: "Clean high-contrast light canvas with cyan precision highlights.",
    swatch: "#F8FAFC",
  },
  {
    id: "forest",
    name: "Forest Craft",
    description: "Natural sage-white paper with deep evergreen accents.",
    swatch: "#F4F7F5",
  },
  {
    id: "obsidian",
    name: "Obsidian Studio",
    description: "High-contrast midnight surface for technical builders.",
    swatch: "#0B1120",
  },
];

export const PITCH_DECK_THEMES: Array<{
  id: PitchDeckThemeId;
  name: string;
  description: string;
  bg: string;
  accent: string;
}> = [
  {
    id: "foundry",
    name: "Foundry Editorial",
    description: "Warm cream slides with terracotta & Fraunces display headings.",
    bg: "#F5F1EA",
    accent: "#C4553B",
  },
  {
    id: "cyan",
    name: "Precision Light",
    description: "Crisp white SaaS boardroom slides with cyan highlights.",
    bg: "#FFFFFF",
    accent: "#0891B2",
  },
  {
    id: "obsidian",
    name: "Obsidian Executive",
    description: "Deep slate investor presentation with luminous cyan telemetry.",
    bg: "#090E1A",
    accent: "#22D3EE",
  },
  {
    id: "forest",
    name: "Institutional Sage",
    description: "Quiet off-white canvas with deep forest emerald anchors.",
    bg: "#F6F8F6",
    accent: "#2E5A44",
  },
];

export const AVAILABILITY_OPTIONS = [
  "Open to Co-Founders",
  "Raising Pre-Seed / Seed",
  "Open to Founding Engineer Roles",
  "Open to Internships & Collaborations",
  "Available for Advisory / Fractional",
  "Heads Down Building",
] as const;

export const SLIDE_TEMPLATES: Array<{
  type: PitchSlideType;
  label: string;
  defaultKicker: string;
  defaultTitle: string;
  defaultSubtitle: string;
  defaultLayout: PitchSlideLayout;
  defaultBullets: string[];
}> = [
  {
    type: "cover",
    label: "Cover / Title",
    defaultKicker: "Venture Overview",
    defaultTitle: "Your Venture Name",
    defaultSubtitle: "One-line thesis explaining who you serve and the shift you unlock.",
    defaultLayout: "centered",
    defaultBullets: [
      "Stage & Sector",
      "Founder & Location",
      "Contact / Live Demo Link",
    ],
  },
  {
    type: "problem",
    label: "The Problem",
    defaultKicker: "01 · Problem",
    defaultTitle: "What broken workflow or pain point exists today?",
    defaultSubtitle: "Describe the concrete bottleneck experienced by your target customer.",
    defaultLayout: "split",
    defaultBullets: [
      "Who feels this pain most acutely and how often it occurs",
      "Why existing workarounds fail or cost too much time/money",
      "What changed recently that makes solving this urgent now",
    ],
  },
  {
    type: "solution",
    label: "Solution & Insight",
    defaultKicker: "02 · Solution",
    defaultTitle: "A faster, simpler way to solve it",
    defaultSubtitle: "Explain your core product insight in plain language.",
    defaultLayout: "split",
    defaultBullets: [
      "Core mechanism that removes friction from the user workflow",
      "Measurable before-and-after shift for the customer",
      "Why your approach is hard to replicate quickly",
    ],
  },
  {
    type: "product",
    label: "Product & Architecture",
    defaultKicker: "03 · Product",
    defaultTitle: "How the product works in three steps",
    defaultSubtitle: "Highlight the live workflow, technical moat, or product surface.",
    defaultLayout: "metrics-first",
    defaultBullets: [
      "Step 1: Connect or ingest existing workflow context",
      "Step 2: Automated analysis, matching, or execution",
      "Step 3: Actionable output integrated where teams work",
    ],
  },
  {
    type: "market",
    label: "Market Opportunity",
    defaultKicker: "04 · Market",
    defaultTitle: "Bottom-up market sizing",
    defaultSubtitle: "Ground your TAM / SAM / SOM in real customer counts and ACV.",
    defaultLayout: "metrics-first",
    defaultBullets: [
      "Initial wedge segment you can dominate first",
      "Expansion path into adjacent buyer personas or geographies",
      "Macro tailwinds accelerating adoption this year",
    ],
  },
  {
    type: "traction",
    label: "Traction & Proof",
    defaultKicker: "05 · Traction",
    defaultTitle: "Early validation and customer pull",
    defaultSubtitle: "Share real usage, waitlist, revenue, or pilot milestones.",
    defaultLayout: "metrics-first",
    defaultBullets: [
      "Key pilot customers, active teams, or retention signals",
      "Notable product velocity shipped in the last 90 days",
      "Organic referral or inbound demand channels",
    ],
  },
  {
    type: "business-model",
    label: "Business Model",
    defaultKicker: "06 · Business Model",
    defaultTitle: "How we capture value",
    defaultSubtitle: "Pricing tiers, unit economics, and expansion levers.",
    defaultLayout: "split",
    defaultBullets: [
      "Primary monetization model (SaaS seat, usage, take-rate)",
      "Target contract value and gross margin profile",
      "Net dollar retention / expansion triggers over time",
    ],
  },
  {
    type: "gtm",
    label: "Go-To-Market",
    defaultKicker: "07 · Go-To-Market",
    defaultTitle: "Repeatable distribution engine",
    defaultSubtitle: "How you reach your first 100 and next 1,000 customers.",
    defaultLayout: "split",
    defaultBullets: [
      "Wedge acquisition channel already producing leads",
      "Founder-led sales / community / PLG conversion loop",
      "Key ecosystem partnerships or channel multipliers",
    ],
  },
  {
    type: "competition",
    label: "Competitive Landscape",
    defaultKicker: "08 · Competition & Moat",
    defaultTitle: "Why incumbents miss this wedge",
    defaultSubtitle: "Compare your positioning against legacy tools and point solutions.",
    defaultLayout: "comparison",
    defaultBullets: [
      "Legacy suites: slow, fragmented, built for older workflows",
      "Point tools: lack end-to-end context or collaboration",
      "Our moat: proprietary workflow data + speed of execution",
    ],
  },
  {
    type: "team",
    label: "Team",
    defaultKicker: "09 · Team",
    defaultTitle: "Built by operators who lived the problem",
    defaultSubtitle: "Highlight relevant domain depth, shipped products, and complementary skills.",
    defaultLayout: "split",
    defaultBullets: [
      "Founder background and prior shipped systems or ventures",
      "Core technical & GTM capabilities in-house today",
      "Advisors or early collaborators backing the build",
    ],
  },
  {
    type: "financials",
    label: "Roadmap & Milestones",
    defaultKicker: "10 · Roadmap",
    defaultTitle: "12–18 month execution plan",
    defaultSubtitle: "Concrete product and revenue milestones unlocked next.",
    defaultLayout: "metrics-first",
    defaultBullets: [
      "Q1–Q2: Ship core GA release & convert initial design partners",
      "Q3–Q4: Scale repeatable acquisition & automate onboarding",
      "Next stage readiness benchmarks",
    ],
  },
  {
    type: "ask",
    label: "The Ask & Use of Funds",
    defaultKicker: "11 · The Ask",
    defaultTitle: "Partner with us for the next milestone",
    defaultSubtitle: "Capital or co-builder ask and exact allocation across priorities.",
    defaultLayout: "centered",
    defaultBullets: [
      "Engineering & Product velocity (55%)",
      "Customer acquisition & GTM experiments (30%)",
      "Infrastructure, compliance & runway buffer (15%)",
    ],
  },
  {
    type: "custom",
    label: "Custom Slide",
    defaultKicker: "Appendix",
    defaultTitle: "Custom Narrative Slide",
    defaultSubtitle: "Add architecture details, case studies, or investor Q&A.",
    defaultLayout: "split",
    defaultBullets: ["Key point one", "Key point two", "Key point three"],
  },
];

function makeId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

export function createSlideFromTemplate(type: PitchSlideType, indexHint = 0): PitchSlide {
  const tpl = SLIDE_TEMPLATES.find((t) => t.type === type) || SLIDE_TEMPLATES[0];
  return {
    id: makeId("slide") + (indexHint ? `-${indexHint}` : ""),
    type: tpl.type,
    kicker: tpl.defaultKicker,
    title: tpl.defaultTitle,
    subtitle: tpl.defaultSubtitle,
    bullets: [...tpl.defaultBullets],
    metrics: [],
    callout: "",
    ctaLabel: "",
    ctaUrl: "",
    layout: tpl.defaultLayout,
    notes: "",
    hidden: false,
  };
}

export function defaultPortfolioDetails(): PortfolioDetails {
  return {
    theme: "editorial",
    customRoleTitle: "",
    location: "",
    timezone: "",
    availabilityStatus: "Open to Co-Founders",
    industry: "",
    goals: "",
    isCofounder: false,
    socials: {
      website: "",
      github: "",
      linkedin: "",
      twitter: "",
      youtube: "",
      calendly: "",
      email: "",
    },
    metrics: [],
    projects: [],
    experiences: [],
    achievements: [],
    showPitchDeckOnPortfolio: true,
  };
}

export function defaultPitchDeckData(): PitchDeckData {
  return {
    enabled: false,
    isPublic: true,
    theme: "foundry",
    companyName: "",
    tagline: "",
    round: "Pre-Seed",
    askAmount: "",
    valuationOrInstrument: "SAFE",
    contactEmail: "",
    externalDeckUrl: "",
    demoVideoUrl: "",
    slides: [],
  };
}

export function createStarterPitchDeck(ctx: {
  companyName?: string;
  tagline?: string;
  round?: string;
  industry?: string;
  goals?: string;
  bio?: string;
  fullName?: string;
  skills?: string[];
  projects?: PortfolioProject[];
  contactEmail?: string;
  website?: string;
}): PitchDeckData {
  const company = ctx.companyName?.trim() || "Your Venture";
  const tagline =
    ctx.tagline?.trim() ||
    "Clarify the transformation your product delivers in one crisp sentence.";
  const founderName = ctx.fullName?.trim() || "Founder";
  const stage = ctx.round?.trim() || "Pre-Seed";
  const primaryProject = ctx.projects?.[0];

  const slideDefs: Array<Partial<PitchSlide> & { type: PitchSlideType }> = [
    {
      type: "cover",
      kicker: `${stage}${ctx.industry ? ` · ${ctx.industry}` : ""}`,
      title: company,
      subtitle: tagline,
      bullets: [
        `Led by ${founderName}`,
        primaryProject ? `Flagship build: ${primaryProject.title}` : "Live product & builder thesis",
        ctx.contactEmail || "Reach out for full data room",
      ],
      ctaLabel: ctx.website ? "Visit Product" : "",
      ctaUrl: ctx.website && isSafeHttpsUrl(ctx.website) ? ctx.website : "",
      layout: "centered",
    },
    {
      type: "problem",
      kicker: "01 · The Problem",
      title: `Why ${ctx.industry || "this market"} is stuck with slow workarounds`,
      subtitle: "Frame the exact pain point your target buyer deals with weekly.",
      bullets: [
        "Teams lose hours stitching together disconnected spreadsheets and tools.",
        "Existing legacy options are priced and built for late-stage enterprises.",
        "Rising expectations mean the cost of inaction is compounding right now.",
      ],
      layout: "split",
    },
    {
      type: "solution",
      kicker: "02 · Our Solution",
      title: `${company} turns friction into a unified workflow`,
      subtitle: ctx.goals || "Explain your unfair product insight and measurable outcome.",
      bullets: [
        primaryProject?.summary || "Single workspace connecting discovery, execution, and proof.",
        "Fast onboarding so new users see value in minutes instead of weeks.",
        "Built natively for modern collaborative teams.",
      ],
      layout: "split",
    },
    {
      type: "product",
      kicker: "03 · Product",
      title: "Designed for immediate utility and compounding proof",
      subtitle: primaryProject?.impact || "Walk investors through the core product loop.",
      bullets: [
        "Capture structured inputs with minimal manual overhead",
        "Automate matching, synthesis, and next-step workflows",
        "Publish verifiable outcomes externally in one click",
      ],
      metrics: primaryProject?.techStack?.length
        ? [
            { label: "Status", value: primaryProject.status, note: primaryProject.title },
            {
              label: "Core Stack",
              value: primaryProject.techStack.slice(0, 2).join(" + "),
              note: "Production architecture",
            },
          ]
        : [],
      layout: "metrics-first",
    },
    {
      type: "market",
      kicker: "04 · Market Opportunity",
      title: "Bottom-up wedge with multi-segment expansion",
      subtitle: "Replace the placeholders below with your verified bottom-up sizing.",
      bullets: [
        "TAM: Total global spend across the broader category",
        "SAM: Active digital buyers in your primary geography & segment",
        "SOM: Realistic 24-month reachable footprint via your wedge",
      ],
      metrics: [
        { label: "TAM", value: "To confirm", note: "Global category" },
        { label: "SAM", value: "To confirm", note: "Serviceable segment" },
        { label: "SOM (24m)", value: "To confirm", note: "Initial wedge" },
      ],
      layout: "metrics-first",
    },
    {
      type: "traction",
      kicker: "05 · Traction & Validation",
      title: "Momentum built so far",
      subtitle: "Add your real metrics, user interviews, pilots, or shipping cadence.",
      bullets: [
        primaryProject?.impact || "Shipped core MVP and validated with early users",
        "Active iteration loop with weekly product releases",
        "Add retention, waitlist, or revenue milestones here",
      ],
      metrics: [
        { label: "Stage", value: stage, note: "Current milestone" },
        { label: "Active Users / Pilots", value: "Add metric", note: "Verified count" },
      ],
      layout: "metrics-first",
    },
    {
      type: "business-model",
      kicker: "06 · Business Model",
      title: "Clear path to durable unit economics",
      subtitle: "How customers pay and why revenue expands per account.",
      bullets: [
        "Self-serve / team subscription tier for immediate adoption",
        "Usage or seat expansion as teams invite collaborators",
        "Enterprise / institutional tier for verified governance & analytics",
      ],
      layout: "split",
    },
    {
      type: "gtm",
      kicker: "07 · Go-To-Market",
      title: "Winning our first 100 customers",
      subtitle: "Focused distribution before broad paid acquisition.",
      bullets: [
        "Founder-led outreach + high-signal community ecosystems",
        "Product-led sharing loops built directly into user outputs",
        "Targeted ecosystem partnerships to lower CAC",
      ],
      layout: "split",
    },
    {
      type: "team",
      kicker: "08 · Team",
      title: `${founderName} & Builders`,
      subtitle: ctx.bio || "Why this team has the founder-market fit to execute.",
      bullets: [
        ctx.skills?.length
          ? `Core strengths: ${ctx.skills.slice(0, 6).join(", ")}`
          : "Full-stack product engineering, design, and customer discovery",
        "High shipping velocity with lean capital efficiency",
        "Add co-founders, advisors, or key hires here",
      ],
      layout: "split",
    },
    {
      type: "ask",
      kicker: "09 · The Ask",
      title: `Raising ${stage} to hit next inflection point`,
      subtitle: "Outline your target raise, runway goal, and key milestones.",
      bullets: [
        "55% Product & Core Engineering",
        "30% Customer Discovery & GTM",
        "15% Infrastructure & Operations",
      ],
      callout: "Let's build the next chapter together.",
      layout: "centered",
    },
  ];

  const slides: PitchSlide[] = slideDefs.map((def, i) => {
    const base = createSlideFromTemplate(def.type, i + 1);
    return {
      ...base,
      ...def,
      id: base.id,
      bullets: def.bullets || base.bullets,
      metrics: def.metrics || base.metrics,
    };
  });

  return {
    enabled: true,
    isPublic: true,
    theme: "foundry",
    companyName: company,
    tagline,
    round: stage,
    askAmount: "",
    valuationOrInstrument: "SAFE",
    contactEmail: ctx.contactEmail || "",
    externalDeckUrl: "",
    demoVideoUrl: "",
    slides,
    updatedAt: new Date().toISOString(),
  };
}

function cleanUrl(v: unknown): string {
  return typeof v === "string" && isSafeHttpsUrl(v.trim()) ? v.trim() : "";
}

function cleanStr(v: unknown, max = 500): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export function parsePortfolioEnvelope(
  rawLinks: unknown,
  fallback?: {
    portfolioUrls?: unknown;
    company?: string | null;
    startupName?: string | null;
    startupStage?: string | null;
    headline?: string | null;
    bio?: string | null;
    availability?: string | null;
    industry?: string | null;
    goals?: string | null;
    isCofounder?: boolean | null;
    linkedinUrl?: string | null;
    githubUrl?: string | null;
    location?: string | null;
    timezone?: string | null;
  },
): PortfolioEnvelope {
  const basePortfolio = defaultPortfolioDetails();
  if (fallback?.availability) basePortfolio.availabilityStatus = cleanStr(fallback.availability, 80);
  if (fallback?.industry) basePortfolio.industry = cleanStr(fallback.industry, 80);
  if (fallback?.goals) basePortfolio.goals = cleanStr(fallback.goals, 800);
  if (typeof fallback?.isCofounder === "boolean") basePortfolio.isCofounder = fallback.isCofounder;
  if (fallback?.location) basePortfolio.location = cleanStr(fallback.location, 120);
  if (fallback?.timezone) basePortfolio.timezone = cleanStr(fallback.timezone, 80);
  if (fallback?.linkedinUrl) basePortfolio.socials.linkedin = cleanUrl(fallback.linkedinUrl);
  if (fallback?.githubUrl) basePortfolio.socials.github = cleanUrl(fallback.githubUrl);

  const baseDeck = defaultPitchDeckData();
  if (fallback?.startupName || fallback?.company) {
    baseDeck.companyName = cleanStr(fallback.startupName || fallback.company, 120);
  }
  if (fallback?.headline) {
    baseDeck.tagline = cleanStr(fallback.headline, 240);
  }
  if (fallback?.startupStage) {
    baseDeck.round = cleanStr(fallback.startupStage, 80);
  }

  const normalizeBioLinks = (arr: unknown[]): BioLink[] =>
    arr
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
      .filter((item) => typeof item.url === "string" && isSafeHttpsUrl(item.url.trim()))
      .slice(0, 20)
      .map((item) => ({
        title: cleanStr(item.title, 80) || "Link",
        url: String(item.url).trim(),
        icon: cleanStr(item.icon, 40) || undefined,
        category: cleanStr(item.category, 40) || undefined,
      }));

  // Case 1: Legacy array stored in profiles.links
  if (Array.isArray(rawLinks)) {
    return {
      version: 2,
      links: normalizeBioLinks(rawLinks),
      portfolio: basePortfolio,
      pitchDeck: baseDeck,
    };
  }

  // Case 2: Version 2 object stored in profiles.links
  if (rawLinks && typeof rawLinks === "object") {
    const obj = rawLinks as Record<string, unknown>;
    const links = Array.isArray(obj.links) ? normalizeBioLinks(obj.links) : [];

    const rawPort = (obj.portfolio && typeof obj.portfolio === "object"
      ? obj.portfolio
      : {}) as Record<string, unknown>;
    const rawSocials = (rawPort.socials && typeof rawPort.socials === "object"
      ? rawPort.socials
      : {}) as Record<string, unknown>;

    const theme = (["editorial", "slate", "forest", "obsidian"] as const).includes(
      rawPort.theme as PortfolioThemeId,
    )
      ? (rawPort.theme as PortfolioThemeId)
      : basePortfolio.theme;

    const portfolio: PortfolioDetails = {
      theme,
      customRoleTitle: cleanStr(rawPort.customRoleTitle, 100),
      location: cleanStr(rawPort.location, 120) || basePortfolio.location,
      timezone: cleanStr(rawPort.timezone, 80) || basePortfolio.timezone,
      availabilityStatus:
        cleanStr(rawPort.availabilityStatus, 100) || basePortfolio.availabilityStatus,
      industry: cleanStr(rawPort.industry, 80) || basePortfolio.industry,
      goals: cleanStr(rawPort.goals, 800) || basePortfolio.goals,
      isCofounder:
        typeof rawPort.isCofounder === "boolean"
          ? rawPort.isCofounder
          : basePortfolio.isCofounder,
      socials: {
        website: cleanUrl(rawSocials.website),
        github: cleanUrl(rawSocials.github) || basePortfolio.socials.github,
        linkedin: cleanUrl(rawSocials.linkedin) || basePortfolio.socials.linkedin,
        twitter: cleanUrl(rawSocials.twitter),
        youtube: cleanUrl(rawSocials.youtube),
        calendly: cleanUrl(rawSocials.calendly),
        email: cleanStr(rawSocials.email, 120),
      },
      metrics: Array.isArray(rawPort.metrics)
        ? rawPort.metrics
            .filter((m): m is Record<string, unknown> => Boolean(m && typeof m === "object"))
            .slice(0, 6)
            .map((m, idx) => ({
              id: cleanStr(m.id, 60) || `m-${idx}`,
              label: cleanStr(m.label, 60),
              value: cleanStr(m.value, 60),
              context: cleanStr(m.context, 80) || undefined,
            }))
            .filter((m) => m.label && m.value)
        : [],
      projects: Array.isArray(rawPort.projects)
        ? rawPort.projects
            .filter((p): p is Record<string, unknown> => Boolean(p && typeof p === "object"))
            .slice(0, 12)
            .map((p, idx) => ({
              id: cleanStr(p.id, 60) || `proj-${idx}`,
              title: cleanStr(p.title, 100),
              role: cleanStr(p.role, 80),
              status: (["Live", "Beta", "MVP", "Open Source", "Concept", "Acquired"] as const).includes(
                p.status as PortfolioProject["status"],
              )
                ? (p.status as PortfolioProject["status"])
                : "Live",
              summary: cleanStr(p.summary, 600),
              impact: cleanStr(p.impact, 240) || undefined,
              techStack: Array.isArray(p.techStack)
                ? p.techStack.map((t) => cleanStr(t, 40)).filter(Boolean).slice(0, 10)
                : [],
              liveUrl: cleanUrl(p.liveUrl) || undefined,
              repoUrl: cleanUrl(p.repoUrl) || undefined,
              featured: p.featured !== false,
            }))
            .filter((p) => p.title)
        : [],
      experiences: Array.isArray(rawPort.experiences)
        ? rawPort.experiences
            .filter((e): e is Record<string, unknown> => Boolean(e && typeof e === "object"))
            .slice(0, 12)
            .map((e, idx) => ({
              id: cleanStr(e.id, 60) || `exp-${idx}`,
              kind: (["work", "venture", "education"] as const).includes(
                e.kind as PortfolioExperience["kind"],
              )
                ? (e.kind as PortfolioExperience["kind"])
                : "work",
              organization: cleanStr(e.organization, 120),
              roleOrDegree: cleanStr(e.roleOrDegree, 120),
              period: cleanStr(e.period, 60),
              location: cleanStr(e.location, 80) || undefined,
              highlights: cleanStr(e.highlights, 500) || undefined,
            }))
            .filter((e) => e.organization || e.roleOrDegree)
        : [],
      achievements: Array.isArray(rawPort.achievements)
        ? rawPort.achievements
            .filter((a): a is Record<string, unknown> => Boolean(a && typeof a === "object"))
            .slice(0, 12)
            .map((a, idx) => ({
              id: cleanStr(a.id, 60) || `ach-${idx}`,
              title: cleanStr(a.title, 140),
              issuer: cleanStr(a.issuer, 100),
              year: cleanStr(a.year, 20),
              url: cleanUrl(a.url) || undefined,
            }))
            .filter((a) => a.title)
        : [],
      showPitchDeckOnPortfolio: rawPort.showPitchDeckOnPortfolio !== false,
    };

    const rawDeck = (obj.pitchDeck && typeof obj.pitchDeck === "object"
      ? obj.pitchDeck
      : {}) as Record<string, unknown>;
    const deckTheme = (["foundry", "obsidian", "cyan", "forest"] as const).includes(
      rawDeck.theme as PitchDeckThemeId,
    )
      ? (rawDeck.theme as PitchDeckThemeId)
      : baseDeck.theme;

    const pitchDeck: PitchDeckData = {
      enabled: Boolean(rawDeck.enabled),
      isPublic: rawDeck.isPublic !== false,
      theme: deckTheme,
      companyName: cleanStr(rawDeck.companyName, 120) || baseDeck.companyName,
      tagline: cleanStr(rawDeck.tagline, 240) || baseDeck.tagline,
      round: cleanStr(rawDeck.round, 80) || baseDeck.round,
      askAmount: cleanStr(rawDeck.askAmount, 60),
      valuationOrInstrument: cleanStr(rawDeck.valuationOrInstrument, 80) || "SAFE",
      contactEmail: cleanStr(rawDeck.contactEmail, 120),
      externalDeckUrl: cleanUrl(rawDeck.externalDeckUrl),
      demoVideoUrl: cleanUrl(rawDeck.demoVideoUrl),
      updatedAt: cleanStr(rawDeck.updatedAt, 60) || undefined,
      slides: Array.isArray(rawDeck.slides)
        ? rawDeck.slides
            .filter((s): s is Record<string, unknown> => Boolean(s && typeof s === "object"))
            .slice(0, 24)
            .map((s, idx) => ({
              id: cleanStr(s.id, 60) || `slide-${idx + 1}`,
              type: (SLIDE_TEMPLATES.some((t) => t.type === s.type)
                ? s.type
                : "custom") as PitchSlideType,
              kicker: cleanStr(s.kicker, 80),
              title: cleanStr(s.title, 180) || "Untitled Slide",
              subtitle: cleanStr(s.subtitle, 400),
              bullets: Array.isArray(s.bullets)
                ? s.bullets.map((b) => cleanStr(b, 260)).filter(Boolean).slice(0, 8)
                : [],
              metrics: Array.isArray(s.metrics)
                ? s.metrics
                    .filter((m): m is Record<string, unknown> => Boolean(m && typeof m === "object"))
                    .slice(0, 4)
                    .map((m) => ({
                      label: cleanStr(m.label, 60),
                      value: cleanStr(m.value, 60),
                      note: cleanStr(m.note, 80) || undefined,
                    }))
                    .filter((m) => m.label && m.value)
                : [],
              callout: cleanStr(s.callout, 240) || undefined,
              ctaLabel: cleanStr(s.ctaLabel, 60) || undefined,
              ctaUrl: cleanUrl(s.ctaUrl) || undefined,
              layout: (["split", "centered", "metrics-first", "comparison"] as const).includes(
                s.layout as PitchSlideLayout,
              )
                ? (s.layout as PitchSlideLayout)
                : "split",
              notes: cleanStr(s.notes, 1000) || undefined,
              hidden: Boolean(s.hidden),
            }))
        : [],
    };

    return {
      version: 2,
      links,
      portfolio,
      pitchDeck,
    };
  }

  // Fallback: populate links from portfolio_urls if links is empty/null
  const fallbackLinks: BioLink[] = Array.isArray(fallback?.portfolioUrls)
    ? fallback.portfolioUrls
        .filter((u): u is string => typeof u === "string" && isSafeHttpsUrl(u))
        .slice(0, 20)
        .map((u) => {
          try {
            return { title: new URL(u).hostname.replace(/^www\./, ""), url: u };
          } catch {
            return { title: "Portfolio Link", url: u };
          }
        })
    : [];

  return {
    version: 2,
    links: fallbackLinks,
    portfolio: basePortfolio,
    pitchDeck: baseDeck,
  };
}

export function computePortfolioCompleteness(input: {
  fullName?: string;
  username?: string;
  headline?: string;
  bio?: string;
  skillsCount?: number;
  linksCount?: number;
  envelope: PortfolioEnvelope;
}): { score: number; completed: number; total: number; missing: string[] } {
  const checks: Array<{ label: string; ok: boolean }> = [
    { label: "Display name & @handle", ok: Boolean(input.fullName?.trim() && input.username?.trim()) },
    { label: "Headline & bio narrative", ok: Boolean(input.headline?.trim() && input.bio?.trim()) },
    { label: "Core skills", ok: (input.skillsCount || 0) >= 3 },
    { label: "Location or availability", ok: Boolean(input.envelope.portfolio.location || input.envelope.portfolio.availabilityStatus) },
    {
      label: "Social or contact link",
      ok: Boolean(
        Object.values(input.envelope.portfolio.socials).some((v) => Boolean(v?.trim())) ||
          (input.linksCount || 0) > 0,
      ),
    },
    { label: "Featured project / case study", ok: input.envelope.portfolio.projects.length > 0 },
    { label: "Experience or education", ok: input.envelope.portfolio.experiences.length > 0 },
    { label: "Pitch deck slides", ok: input.envelope.pitchDeck.slides.length >= 3 },
  ];
  const completed = checks.filter((c) => c.ok).length;
  const total = checks.length;
  return {
    score: Math.round((completed / total) * 100),
    completed,
    total,
    missing: checks.filter((c) => !c.ok).map((c) => c.label),
  };
}

// Strict Zod schemas for API validation in /api/profile
const optionalHttpsOrEmpty = z
  .string()
  .trim()
  .max(500)
  .refine((val) => val === "" || isSafeHttpsUrl(val), {
    message: "URLs must start with https://",
  });

const optionalEmailOrEmpty = z
  .string()
  .trim()
  .max(120)
  .refine((val) => val === "" || z.string().email().safeParse(val).success, {
    message: "Must be a valid email address",
  });

export const bioLinkSchema = z.object({
  title: z.string().trim().min(1).max(80),
  url: safeHttpsUrlSchema(),
  icon: z.string().trim().max(40).optional(),
  category: z.string().trim().max(40).optional(),
});

export const portfolioEnvelopeSchema = z.object({
  version: z.literal(2),
  links: z.array(bioLinkSchema).max(20),
  portfolio: z.object({
    theme: z.enum(["editorial", "slate", "forest", "obsidian"]),
    customRoleTitle: z.string().trim().max(100),
    location: z.string().trim().max(120),
    timezone: z.string().trim().max(80),
    availabilityStatus: z.string().trim().max(100),
    industry: z.string().trim().max(80),
    goals: z.string().trim().max(800),
    isCofounder: z.boolean(),
    socials: z.object({
      website: optionalHttpsOrEmpty,
      github: optionalHttpsOrEmpty,
      linkedin: optionalHttpsOrEmpty,
      twitter: optionalHttpsOrEmpty,
      youtube: optionalHttpsOrEmpty,
      calendly: optionalHttpsOrEmpty,
      email: optionalEmailOrEmpty,
    }),
    metrics: z
      .array(
        z.object({
          id: z.string().trim().min(1).max(60),
          label: z.string().trim().min(1).max(60),
          value: z.string().trim().min(1).max(60),
          context: z.string().trim().max(80).optional(),
        }),
      )
      .max(6),
    projects: z
      .array(
        z.object({
          id: z.string().trim().min(1).max(60),
          title: z.string().trim().min(1).max(100),
          role: z.string().trim().max(80),
          status: z.enum(["Live", "Beta", "MVP", "Open Source", "Concept", "Acquired"]),
          summary: z.string().trim().max(600),
          impact: z.string().trim().max(240).optional(),
          techStack: z.array(z.string().trim().min(1).max(40)).max(10),
          liveUrl: optionalHttpsOrEmpty.optional(),
          repoUrl: optionalHttpsOrEmpty.optional(),
          featured: z.boolean(),
        }),
      )
      .max(12),
    experiences: z
      .array(
        z.object({
          id: z.string().trim().min(1).max(60),
          kind: z.enum(["work", "venture", "education"]),
          organization: z.string().trim().min(1).max(120),
          roleOrDegree: z.string().trim().max(120),
          period: z.string().trim().max(60),
          location: z.string().trim().max(80).optional(),
          highlights: z.string().trim().max(500).optional(),
        }),
      )
      .max(12),
    achievements: z
      .array(
        z.object({
          id: z.string().trim().min(1).max(60),
          title: z.string().trim().min(1).max(140),
          issuer: z.string().trim().max(100),
          year: z.string().trim().max(20),
          url: optionalHttpsOrEmpty.optional(),
        }),
      )
      .max(12),
    showPitchDeckOnPortfolio: z.boolean(),
  }),
  pitchDeck: z.object({
    enabled: z.boolean(),
    isPublic: z.boolean(),
    theme: z.enum(["foundry", "obsidian", "cyan", "forest"]),
    companyName: z.string().trim().max(120),
    tagline: z.string().trim().max(240),
    round: z.string().trim().max(80),
    askAmount: z.string().trim().max(60),
    valuationOrInstrument: z.string().trim().max(80),
    contactEmail: optionalEmailOrEmpty,
    externalDeckUrl: optionalHttpsOrEmpty,
    demoVideoUrl: optionalHttpsOrEmpty,
    updatedAt: z.string().trim().max(60).optional(),
    slides: z
      .array(
        z.object({
          id: z.string().trim().min(1).max(60),
          type: z.enum([
            "cover",
            "problem",
            "solution",
            "product",
            "market",
            "traction",
            "business-model",
            "gtm",
            "competition",
            "team",
            "financials",
            "ask",
            "custom",
          ]),
          kicker: z.string().trim().max(80),
          title: z.string().trim().min(1).max(180),
          subtitle: z.string().trim().max(400),
          bullets: z.array(z.string().trim().min(1).max(260)).max(8),
          metrics: z
            .array(
              z.object({
                label: z.string().trim().min(1).max(60),
                value: z.string().trim().min(1).max(60),
                note: z.string().trim().max(80).optional(),
              }),
            )
            .max(4),
          callout: z.string().trim().max(240).optional(),
          ctaLabel: z.string().trim().max(60).optional(),
          ctaUrl: optionalHttpsOrEmpty.optional(),
          layout: z.enum(["split", "centered", "metrics-first", "comparison"]),
          notes: z.string().trim().max(1000).optional(),
          hidden: z.boolean().optional(),
        }),
      )
      .max(24),
  }),
});

export const linksPayloadSchema = z.union([
  z.array(bioLinkSchema).max(20),
  portfolioEnvelopeSchema,
]);
