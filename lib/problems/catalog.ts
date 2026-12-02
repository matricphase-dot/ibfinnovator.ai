export type ProblemDifficulty = "IDEA" | "MVP" | "BETA";

export interface ProblemStatement {
  id: string;
  numericId: number;
  domain: string;
  stage: ProblemDifficulty;
  title: string;
  persona: string;
  bottleneck: string;
  context: string;
  outcome: string;
  statement: string;
  skills: string[];
}

interface DomainBlueprint {
  domain: string;
  skills: string[];
  personas: string[];
  bottlenecks: string[];
  contexts: string[];
  outcomes: string[];
}

const DOMAIN_BLUEPRINTS: DomainBlueprint[] = [
  {
    domain: "FinTech",
    skills: ["TypeScript", "PostgreSQL", "Payments API", "Compliance"],
    personas: [
      "independent cross-border freelancers",
      "Tier-2 SMB wholesalers",
      "micro-lending NBFC credit officers",
      "multi-currency SaaS finance teams",
      "rural cooperative credit unions",
      "gig-economy fleet operators",
      "first-time retail bond investors",
      "export-import customs brokers",
      "creator-led agency bookkeepers",
      "B2B invoice factoring desks",
    ],
    bottlenecks: [
      "manual reconciliation of split-settlement payouts across gateways",
      "48-hour FX settlement delays and opaque hidden spread fees",
      "high false-positive KYC/AML rejections for thin-file applicants",
      "untracked cash-flow gaps between 60-day receivables and weekly payroll",
      "fragmented GST/VAT tax withholding across multiple jurisdictions",
      "duplicate fraud chargebacks with missing dispute evidence logs",
      "spreadsheet-driven credit underwriting without live cash-flow signals",
      "manual penny-drop bank verification failures in rural branches",
      "unreconciled escrow milestones for multi-vendor retainers",
      "slow merchant onboarding taking 10+ business days",
    ],
    contexts: [
      "in emerging markets with intermittent banking APIs",
      "for teams operating without a dedicated compliance officer",
      "across high-volume low-ticket micro-transactions",
      "under strict RBI, PCI-DSS, and audit-trail mandates",
      "during seasonal cash-crunch cycles for sub-50-person businesses",
      "across WhatsApp-first vendor and customer workflows",
      "for remote teams paying contractors across 15+ currencies",
      "where legacy core-banking ERPs lack real-time webhooks",
      "for newly formalized businesses lacking 3-year tax histories",
      "under instant UPI and real-time rail expectations",
    ],
    outcomes: [
      "cutting payout reconciliation time by 85% and eliminating fee leakage",
      "compressing underwriting turnaround from 7 days to under 15 minutes",
      "reducing false KYC drop-offs by 40% while maintaining zero audit gaps",
      "automating working-capital forecasting before payroll shortfalls occur",
      "enabling instant programmable escrow release on verified delivery",
      "delivering sub-second anomaly alerts before settlement finality",
      "lowering cross-border transfer costs below 0.5% with full transparency",
      "turning live accounting streams into instant creditworthiness scores",
      "automating tax-ready ledger exports across every payout channel",
      "onboarding verified merchants in under 4 minutes end-to-end",
    ],
  },
  {
    domain: "HealthTech",
    skills: ["Python", "HL7/FHIR", "React", "HIPAA Security"],
    personas: [
      "rural primary-care clinics",
      "outpatient diagnostic pathology labs",
      "independent neighborhood pharmacies",
      "home-health chronic-care nurses",
      "hospital discharge coordination teams",
      "dental and ophthalmology group practices",
      "telehealth triage physicians",
      "maternal and neonatal community clinics",
      "physiotherapy rehabilitation centers",
      "clinical trial patient recruitment coordinators",
    ],
    bottlenecks: [
      "delayed insurance prior-authorization approvals stalling urgent treatment",
      "fragmented patient histories trapped across incompatible EHR PDFs",
      "unmonitored cold-chain temperature excursions in vaccine and sample transit",
      "high patient no-show and post-discharge medication non-adherence rates",
      "manual lab report transcription errors between analyzers and doctors",
      "unbilled clinical procedures and 22% claim denial rates",
      "overwhelmed front-desk phone lines for appointment rescheduling",
      "lack of early sepsis or readmission risk triage after discharge",
      "stockouts of critical generics alongside unnoticed near-expiry inventory",
      "slow manual eligibility screening for oncology and rare-disease trials",
    ],
    contexts: [
      "in bandwidth-constrained clinics needing offline-first mobile sync",
      "under strict HIPAA, ABDM, and immutable audit-logging rules",
      "for multilingual patient populations with low digital literacy",
      "across multi-shift nursing teams sharing tablet workstations",
      "within high-volume outpatient facilities seeing 300+ visits daily",
      "for elderly patients managing 4+ concurrent prescriptions at home",
      "across decentralized diagnostic collection centers and hub labs",
      "in resource-limited public health networks with high staff turnover",
      "for specialty practices operating on razor-thin reimbursement margins",
      "during post-operative 30-day recovery windows outside the hospital",
    ],
    outcomes: [
      "reducing insurance claim denials by 60% and accelerating payouts",
      "giving clinicians a unified 30-second longitudinal patient summary",
      "cutting missed appointments and preventable readmissions by 35%",
      "automating cold-chain alerts before biological samples spoil",
      "eliminating manual lab data entry errors across every analyzer",
      "boosting medication adherence through vernacular voice check-ins",
      "saving 2+ hours of physician charting per shift via structured notes",
      "predicting pharmacy stockouts 14 days ahead of demand spikes",
      "matching eligible patients to clinical trials in minutes instead of weeks",
      "streamlining triage routing so urgent cases reach specialists first",
    ],
  },
  {
    domain: "EdTech",
    skills: ["Next.js", "TypeScript", "AI/LLM", "Learning Analytics"],
    personas: [
      "undergraduate engineering students in Tier-2 colleges",
      "vocational trade instructors and polytechnics",
      "K-12 STEM teachers in large 60-student classrooms",
      "self-taught career switchers preparing for tech roles",
      "regional-language competitive exam aspirants",
      "corporate L&D upskilling managers",
      "special-education therapists and IEP coordinators",
      "university lab TAs grading weekly coding assignments",
      "high-school career counselors",
      "cohort-based bootcamp operators",
    ],
    bottlenecks: [
      "generic video lectures that fail to diagnose individual concept gaps",
      "zero verifiable proof-of-work portfolios beyond multiple-choice certificates",
      "hours spent manually grading open-ended labs and subjective answers",
      "75% learner drop-off after week 2 in asynchronous self-paced courses",
      "outdated university syllabi disconnected from live industry stacks",
      "English-only technical terminology blocking vernacular learners",
      "lack of real-time plagiarism vs genuine AI-assisted learning visibility",
      "unstructured peer group projects where 20% do 80% of the work",
      "high cost of 1-on-1 human mentorship and mock technical interviews",
      "inability to map classroom exercises to actual employer competencies",
    ],
    contexts: [
      "on low-end Android phones over intermittent 4G connections",
      "across campuses lacking modern lab hardware or cloud credits",
      "for bilingual learners transitioning from regional schools to English",
      "within accredited degree programs requiring rubric compliance",
      "for working professionals studying only 45 minutes per evening",
      "across cohorts of 500+ students with only 2 teaching assistants",
      "in hands-on engineering, CAD, and clinical simulation courses",
      "for neurodiverse learners needing adaptive pacing and audio scaffolds",
      "where employers demand verifiable Git/project evidence before interviewing",
      "across rural skill-development centers funded by outcome grants",
    ],
    outcomes: [
      "pinpointing exact prerequisite gaps and adapting practice in real time",
      "turning completed coursework into tamper-proof skill portfolios",
      "cutting instructor grading time by 80% with line-by-line rubric feedback",
      "doubling course completion through micro-milestones and peer accountability",
      "delivering interactive vernacular tutoring alongside visual concept maps",
      "simulating realistic production debugging and code-review interviews",
      "matching verified student deliverables directly to hiring pipelines",
      "giving teachers instant classroom mastery heatmaps after each quiz",
      "reducing mentorship costs 10x without sacrificing personalized guidance",
      "keeping curriculum exercises synced with live industry toolchains",
    ],
  },
  {
    domain: "AgriTech",
    skills: ["IoT", "Python", "Computer Vision", "Mobile Offline"],
    personas: [
      "smallholder horticulture farmers",
      "farmer producer organizations (FPOs)",
      "cold-storage warehouse operators",
      "regional mandi grain traders",
      "dairy cooperative collection centers",
      "agri-input retail dealers",
      "crop-insurance field surveyors",
      "precision drone-spraying contractors",
      "organic spice export aggregators",
      "poultry and aquaculture farm managers",
    ],
    bottlenecks: [
      "25% post-harvest spoilage from unmonitored humidity and transit delays",
      "late pest and blight detection causing entire-acre yield losses",
      "opaque mandi price discovery forcing distress sales at farmgate",
      "adulterated or counterfeit seeds and fertilizers entering local shops",
      "slow manual crop-loss assessments delaying insurance payouts by months",
      "over-irrigation and excessive fertilizer runoff raising input costs",
      "lack of farm-level traceability records required by export buyers",
      "fragmented milk fat/SNF testing and delayed farmer settlement",
      "unplanned equipment breakdowns during narrow 10-day harvest windows",
      "high interest informal credit due to missing verifiable yield histories",
    ],
    contexts: [
      "for farmers using basic smartphones in regional voice dialects",
      "across fragmented 1–3 acre plots with zero Wi-Fi coverage",
      "during erratic monsoon and heatwave weather shifts",
      "under strict EU/US pesticide-residue export compliance rules",
      "across perishable 48-hour farm-to-city supply chains",
      "for cooperatives managing 2,000+ member harvests simultaneously",
      "where cold-chain electricity outages occur 3+ times weekly",
      "across cash-heavy rural input and output marketplaces",
      "for first-time greenhouse and hydroponic growers",
      "under government subsidy and soil-health card reporting mandates",
    ],
    outcomes: [
      "catching crop disease 7 days earlier from smartphone leaf scans",
      "cutting post-harvest spoilage in half via predictive cold-chain routing",
      "giving growers real-time net-price comparisons across nearby mandis",
      "verifying input authenticity via QR batch provenance at purchase",
      "settling parametric weather and crop claims within 72 hours",
      "reducing water and fertilizer spend by 25% via localized advisories",
      "generating export-ready lot traceability from planting to crate",
      "automating instant digital payouts at dairy and grain collection hubs",
      "predicting tractor and pump maintenance before peak harvest",
      "unlocking formal low-interest credit using verified harvest ledgers",
    ],
  },
  {
    domain: "Climate & CleanTech",
    skills: ["Data Engineering", "IoT", "Python", "Grid Modeling"],
    personas: [
      "commercial building facility managers",
      "rooftop solar EPC installers",
      "EV fleet depot operators",
      "industrial Scope-3 sustainability officers",
      "municipal solid-waste contractors",
      "microgrid community operators",
      "voluntary carbon-project developers",
      "textile dyeing and process factories",
      "cold-storage solar-hybrid operators",
      "commercial HVAC maintenance teams",
    ],
    bottlenecks: [
      "30% wasted HVAC and chiller electricity from static schedules",
      "unverified supplier Scope-3 emissions based on generic spend averages",
      "solar inverter degradation and string faults going unnoticed for weeks",
      "high peak-demand utility penalties during simultaneous EV fleet charging",
      "slow, expensive manual MRV audits for carbon and plastic credits",
      "unrecoverable industrial waste heat and water discharge losses",
      "manual utility bill ingestion across hundreds of leased retail sites",
      "inaccurate battery state-of-health forecasting for second-life packs",
      "contaminated municipal recycling streams lowering material recovery",
      "complex ESG compliance filings across CSRD, BRSR, and SEC rules",
    ],
    contexts: [
      "for mid-sized factories lacking sub-metered IoT sensors on older machines",
      "under tightening cross-border CBAM carbon tariff reporting",
      "in grid-unstable industrial zones relying on diesel backup generators",
      "across multi-tenant commercial complexes with split utility incentives",
      "for distributed solar assets spread across 500+ rural rooftops",
      "with tight capex budgets requiring payback under 12 months",
      "across high-water-stress manufacturing corridors",
      "where utility tariffs vary dynamically every 15 minutes",
      "for logistics fleets transitioning their first 20% of vans to EVs",
      "under mandatory third-party auditor verification requirements",
    ],
    outcomes: [
      "slashing commercial HVAC and peak demand charges by 20–30%",
      "automating audit-ready supplier emissions tracking from raw invoices",
      "detecting solar string faults remotely within 1 hour of output drop",
      "orchestrating smart EV depot charging around off-peak tariffs",
      "cutting carbon MRV verification costs by 70% via satellite and sensor data",
      "recovering and reusing 40% of industrial process water",
      "replacing diesel backup hours with automated solar-battery dispatch",
      "extending battery pack lifespans through cell-level thermal analytics",
      "doubling sorted recyclables yield via computer-vision belt sorting",
      "generating one-click regulatory ESG disclosures from live meters",
    ],
  },
  {
    domain: "Supply Chain & Logistics",
    skills: ["TypeScript", "Optimization", "Postgres", "EDI/Webhooks"],
    personas: [
      "mid-market 3PL warehouse operators",
      "independent freight brokers",
      "D2C omni-channel inventory planners",
      "cold-chain pharma distributors",
      "cross-border ocean freight forwarders",
      "last-mile hyperlocal dark-store managers",
      "automotive tier-2 parts suppliers",
      "port drayage dispatch coordinators",
      "reverse-logistics returns processors",
      "wholesale FMCG route-sales distributors",
    ],
    bottlenecks: [
      "20% dead-stock alongside frequent stockouts from static reorder points",
      "manual PDF bill-of-lading and customs HS-code data entry errors",
      "empty backhaul miles costing regional trucking fleets 28% of margin",
      "lack of live detention and demurrage alerts at congested ports",
      "high RTO (return-to-origin) fraud and failed COD deliveries",
      "multi-warehouse inventory drift between ERP, WMS, and storefronts",
      "blind carrier rate shopping leading to 15% parcel overspend",
      "delayed proof-of-delivery signatures stalling carrier invoice payouts",
      "slow manual triage of damaged vs resellable returned e-commerce items",
      "broken temperature chain handoffs between linehaul and last-mile vans",
    ],
    contexts: [
      "across fragmented owner-operator trucking networks without telematics",
      "during peak festive demand spikes of 5x normal order volume",
      "for brands selling simultaneously across Shopify, Amazon, and retail",
      "across multi-leg customs borders with shifting tariff rules",
      "in congested metro zones with strict delivery time-slot windows",
      "where legacy WMS systems rely on batch CSV uploads overnight",
      "for high-SKU catalogs exceeding 25,000 active variants",
      "across cash-on-delivery heavy emerging e-commerce corridors",
      "under strict 2-hour SLA promises for quick-commerce dark stores",
      "for temperature-sensitive biologics and fresh produce",
    ],
    outcomes: [
      "cutting safety-stock capital by 25% while raising on-shelf availability",
      "automating customs and freight invoice auditing with 99% OCR accuracy",
      "matching regional fleets with verified backhaul loads automatically",
      "preventing port demurrage penalties through proactive ETA risk alerts",
      "reducing COD return-to-origin losses by 35% before dispatch",
      "syncing real-time inventory reservations across every sales channel",
      "saving 12% on parcel spend via automated multi-carrier rate routing",
      "releasing carrier settlements instantly upon verified geo-tagged POD",
      "recovering 40% more margin from automated returns grading and restocking",
      "maintaining unbroken thermal compliance logs across every handoff",
    ],
  },
  {
    domain: "AI Infrastructure",
    skills: ["Python", "TypeScript", "Eval Pipelines", "Vector/SQL"],
    personas: [
      "enterprise AI product engineering teams",
      "vertical SaaS startups shipping LLM agents",
      "regulated fintech ML compliance leads",
      "multimodal customer-support automation teams",
      "edge-AI robotics and vision developers",
      "open-source model fine-tuning teams",
      "enterprise RAG search platform owners",
      "voice-AI telephony application builders",
      "synthetic data and labeling ops managers",
      "GPU cluster cost-optimization engineers",
    ],
    bottlenecks: [
      "silent prompt and model regressions breaking production agent workflows",
      "unbounded LLM token spend with zero per-tenant cost attribution",
      "PII and prompt-injection leaks across multi-tenant RAG retrieval",
      "stale vector embeddings drifting out of sync with live SQL permissions",
      "800ms+ voice-agent turn latency causing awkward user interruptions",
      "hallucinated tool calls executing irreversible external API mutations",
      "idle GPU clusters running at <30% utilization during batch evals",
      "lack of deterministic replay for debugging failed multi-step agents",
      "manual curation of golden eval datasets from messy production logs",
      "vendor lock-in to a single frontier model provider during outages",
    ],
    contexts: [
      "under SOC2, HIPAA, and strict zero-data-retention customer contracts",
      "for multi-tenant SaaS apps enforcing row-level ACLs on every retrieval",
      "across hybrid local + cloud inference deployments with strict budgets",
      "in high-concurrency production workloads handling 10M+ daily calls",
      "where non-technical PMs need to inspect and tune agent behavior",
      "across multi-provider routing between frontier and small fine-tuned models",
      "for long-running background agents operating over 30+ minutes",
      "in real-time telephony environments with noisy audio channels",
      "under strict EU AI Act auditability and explainability logging",
      "for lean 5-person AI teams shipping weekly without dedicated MLOps",
    ],
    outcomes: [
      "catching prompt regressions in CI before bad outputs reach users",
      "cutting LLM inference bills by 55% via smart caching and small-model routing",
      "enforcing row-level permission filtering inside every RAG query",
      "blocking prompt injections and PII exfiltration at the gateway layer",
      "delivering deterministic trace replay for every production agent failure",
      "auto-converting flagged user sessions into regression test suites",
      "achieving sub-300ms voice-agent turn latency with seamless barge-in",
      "enforcing human-in-the-loop approvals for high-risk tool calls",
      "doubling GPU utilization through elastic spot-instance scheduling",
      "routing seamlessly across providers with zero downtime during API outages",
    ],
  },
  {
    domain: "DevTools",
    skills: ["TypeScript", "Go/Rust", "AST/CI", "Observability"],
    personas: [
      "fast-growing full-stack engineering teams",
      "platform engineering and DevEx leads",
      "database migration and DBA teams",
      "API-first SaaS developer-relations teams",
      "mobile iOS/Android release managers",
      "microservices backend maintainers",
      "QA automation and flaky-test triage teams",
      "open-source library maintainers",
      "monorepo build-pipeline owners",
      "frontend performance and design-system engineers",
    ],
    bottlenecks: [
      "25-minute CI pipelines and flaky E2E tests blocking daily merges",
      "breaking schema migrations causing production locks and rollbacks",
      "drift between OpenAPI specs, SDKs, and live backend handlers",
      "slow onboarding taking new engineers 3 weeks to run services locally",
      "unactionable alert fatigue paging on-call engineers at 3 AM",
      "orphaned feature flags and dead endpoints accumulating tech debt",
      "inconsistent staging environments hiding race conditions until prod",
      "hours spent writing repetitive boilerplate tests for legacy modules",
      "cryptic distributed traces missing business-context user IDs",
      "dependency CVEs flooding PR queues with noisy unexploitable alerts",
    ],
    contexts: [
      "in multi-repo and monorepo TypeScript/Python/Go codebases",
      "for distributed remote teams merging 50+ PRs per day",
      "under zero-downtime deployment requirements on serverless and Kubernetes",
      "with strict PII scrubbing before logs leave production VPCs",
      "across hybrid Next.js + Postgres + Supabase stacks",
      "for small 8-person product teams without dedicated SREs",
      "where third-party webhooks and payment flows are hard to mock locally",
      "under strict SOC2 change-management and PR audit trails",
      "across high-frequency mobile app releases with slow store reviews",
      "for AI-assisted codebases needing automated architectural guardrails",
    ],
    outcomes: [
      "cutting CI test runtimes by 75% via smart affected-graph caching",
      "catching lock-heavy SQL migrations and RLS gaps automatically on PRs",
      "auto-generating typed SDKs and contract tests from live routes",
      "spinning up ephemeral full-stack PR preview environments in 45 seconds",
      "auto-triaging production errors to the exact offending commit and owner",
      "quarantining and root-causing flaky tests before they block releases",
      "cutting CVE noise by 90% via reachability analysis",
      "detecting and safely cleaning up stale feature flags automatically",
      "letting developers replay real sanitized prod traffic against local builds",
      "keeping design tokens and frontend components visually regression-free",
    ],
  },
  {
    domain: "B2B SaaS & Ops",
    skills: ["Next.js", "PostgreSQL", "Workflow Engine", "Integrations"],
    personas: [
      "RevOps and deal-desk managers",
      "customer-onboarding and implementation leads",
      "multi-location franchise operations directors",
      "procurement and vendor-management teams",
      "boutique consulting and agency partners",
      "SaaS customer-success managers",
      "field-service dispatch coordinators",
      "event and conference operations producers",
      "property-management back-office teams",
      "equipment-rental fleet coordinators",
    ],
    bottlenecks: [
      "6-week customer onboarding stalled in scattered email threads and spreadsheets",
      "broken handoffs between sales CRM promises and delivery project scopes",
      "unnoticed customer usage drops leading to surprise renewal churn",
      "manual CPQ quote approvals delaying enterprise deal closes at quarter-end",
      "shadow SaaS sprawl and unused seat licenses wasting 25% of software spend",
      "inconsistent SOP execution across 30+ regional franchise branches",
      "manual vendor security questionnaires eating 15 hours per enterprise deal",
      "unbilled scope-creep hours in fixed-fee client retainers",
      "fragmented ticket escalations lost between Slack, email, and Jira",
      "slow month-end commission and revenue-recognition spreadsheets",
    ],
    contexts: [
      "for lean B2B teams scaling from 50 to 500 enterprise accounts",
      "across organizations split between HubSpot/Salesforce, Slack, and Notion",
      "for non-technical operations managers needing no-code flexibility",
      "with external client portals requiring zero-friction magic-link access",
      "under strict multi-tenant workspace isolation and RBAC policies",
      "across distributed field technicians working from mobile tablets",
      "during rapid M&A integration of newly acquired business units",
      "for high-touch implementation teams managing 20+ concurrent rollouts",
      "under quarterly SOC2 vendor-review and audit cycles",
      "where every manual step adds days to time-to-value",
    ],
    outcomes: [
      "cutting customer onboarding time-to-value from 45 days to under 10 days",
      "syncing closed-won CRM scopes automatically into live delivery milestones",
      "flagging churn risk 60 days early from product telemetry and support tone",
      "automating security questionnaire answers from verified compliance docs",
      "reclaiming 25% of wasted SaaS spend via automated license harvesting",
      "standardizing branch SOP checklists with photo and timestamp verification",
      "capturing billable scope changes automatically before margin erodes",
      "unifying client Slack threads and issue trackers into one audit trail",
      "accelerating quote-to-cash approvals from 5 days to under 2 hours",
      "automating real-time sales commission tracking with zero disputes",
    ],
  },
  {
    domain: "LegalTech",
    skills: ["TypeScript", "NLP/Search", "Document Diff", "RBAC"],
    personas: [
      "in-house legal counsel at Series A–C startups",
      "solo and boutique corporate law practitioners",
      "real-estate title and lease review attorneys",
      "IP and patent prosecution paralegals",
      "immigration visa case managers",
      "M&A due-diligence associates",
      "employment compliance and HR counsel",
      "construction contract claims specialists",
      "privacy/DPO officers handling GDPR/DPDP requests",
      "litigation discovery and deposition teams",
    ],
    bottlenecks: [
      "hours spent redlining routine NDAs, MSAs, and DPAs against internal playbooks",
      "missed auto-renewal deadlines and buried liability caps across 500+ PDFs",
      "slow manual data-room indexing during fundraising and M&A diligence",
      "inconsistent clause fallback positions across sales and legal teams",
      "manual drafting of DSAR/DPDP data-deletion responses under 30-day SLAs",
      "untracked regulatory changes across state and international jurisdictions",
      "error-prone citation checking and exhibit numbering in litigation briefs",
      "delayed outside-counsel legal spend visibility until invoices arrive",
      "fragmented prior-art searches across multilingual patent databases",
      "manual collection of corporate board consents and cap-table resolutions",
    ],
    contexts: [
      "requiring strict client confidentiality with zero model training on docs",
      "inside Microsoft Word and PDF workflows without forcing new tools",
      "for lean 1-person legal departments supporting 200+ employees",
      "across multi-jurisdiction contracts in US, EU, UK, and India",
      "under tight 48-hour deal-desk turnaround expectations",
      "for high-volume standardized vendor and customer agreements",
      "where every AI suggestion must cite the exact source paragraph",
      "under strict bar-association ethics and privilege rules",
      "across legacy scanned image PDFs lacking clean OCR structure",
      "for fast-moving startups preparing for institutional Series A diligence",
    ],
    outcomes: [
      "producing playbook-aligned Word redlines in 90 seconds with citations",
      "extracting every renewal date, SLA, and indemnity cap into a live register",
      "cutting M&A contract diligence review time by 70%",
      "empowering sales reps to self-serve pre-approved NDA fallbacks safely",
      "automating end-to-end DSAR discovery and compliant redaction workflows",
      "flagging risky non-standard clauses before contracts leave draft",
      "tracking outside-counsel matter budgets against real-time milestones",
      "keeping board resolutions, equity grants, and compliance calendars synced",
      "surfacing relevant prior-art overlaps across global filings in minutes",
      "eliminating missed contract renewals and surprise auto-lock-ins",
    ],
  },
  {
    domain: "PropTech",
    skills: ["Next.js", "GIS/Maps", "IoT", "Payments"],
    personas: [
      "independent residential landlords managing 10–100 units",
      "commercial office leasing brokers",
      "student co-living and PG operators",
      "construction site project managers",
      "homeowners association (HOA/RWA) treasurers",
      "short-term vacation rental hosts",
      "industrial warehousing site selectors",
      "residential home inspectors and appraisers",
      "MEP and interior fit-out contractors",
      "affordable housing developers",
    ],
    bottlenecks: [
      "chaotic WhatsApp maintenance requests with lost vendor invoices",
      "stale commercial space listings and weeks wasted on unqualified tours",
      "title-deed encumbrance and zoning verification taking 3+ weeks manually",
      "construction cost overruns from untracked material deliveries and change orders",
      "high tenant move-out deposit disputes due to missing condition photos",
      "unreconciled monthly society dues, utility sub-metering, and late penalties",
      "manual tenant background, income, and lease e-signing friction",
      "low occupancy yields from static seasonal rent pricing",
      "delayed subcontractor lien waivers stalling bank construction draws",
      "lack of energy and air-quality transparency for prospective green tenants",
    ],
    contexts: [
      "for fragmented property portfolios using Excel and paper receipts",
      "across fast-urbanizing Tier-1 and Tier-2 metro corridors",
      "under local rent-control, RERA, and municipal safety inspection laws",
      "for remote NRI or out-of-state property owners",
      "across active construction sites with low connectivity and rugged tablets",
      "during peak college move-in months with 100% turnover in 10 days",
      "for mixed-use retail and co-working spaces with flexible lease terms",
      "where brokers still rely on word-of-mouth availability spreadsheets",
      "under tight bank draw-inspection timelines",
      "for multi-vendor repair networks lacking standardized pricing",
    ],
    outcomes: [
      "automating rent collection, late reminders, and vendor dispatch in one flow",
      "verifying property title, zoning, and flood risk in minutes before offers",
      "eliminating deposit disputes with timestamped move-in/out AI photo logs",
      "catching construction material variance and schedule slippage weekly",
      "qualifying and e-signing verified tenants in under 20 minutes",
      "optimizing dynamic co-living and rental pricing to lift occupancy by 12%",
      "automating society utility billing and transparent reserve-fund ledgers",
      "compressing bank construction draw approvals from 14 days to 48 hours",
      "matching commercial tenants to verified fit-out-ready floorplates instantly",
      "cutting maintenance resolution time in half with pre-vetted local pros",
    ],
  },
  {
    domain: "HR & Future of Work",
    skills: ["TypeScript", "PostgreSQL", "Workflow", "Security"],
    personas: [
      "seed-to-Series B startup founders hiring their first 30 people",
      "technical recruiting coordinators",
      "global remote-first People Ops leads",
      "shift-scheduling managers in retail and hospitality",
      "contract-staffing and EOR agency operators",
      "engineering managers running quarterly performance reviews",
      "DEI and pay-equity compensation analysts",
      "campus university placement cells",
      "blue-collar factory workforce supervisors",
      "fractional executive and consultant networks",
    ],
    bottlenecks: [
      "flooded inboxes of 1,000+ AI-generated resumes per open role",
      "40% candidate drop-off during slow 5-round uncoordinated interview loops",
      "fragmented onboarding checklists leaving new hires without tool access on day 1",
      "manual shift swaps and overtime compliance errors in hourly teams",
      "misclassification and local labor-law risks when hiring contractors abroad",
      "biased, time-consuming annual review cycles written from recency memory",
      "high 90-day new-hire attrition from mismatched role expectations",
      "disconnected payroll, time-off, and expense reimbursements across countries",
      "zero structured offboarding revoking SaaS and Git access reliably",
      "difficulty verifying genuine open-source or portfolio skills in screening",
    ],
    contexts: [
      "for distributed teams operating across 6+ time zones asynchronously",
      "in high-turnover hourly hospitality, logistics, and retail environments",
      "under EU Pay Transparency, GDPR, and local statutory labor laws",
      "for lean 1-person HR teams supporting 100+ employees",
      "where candidates apply primarily via mobile devices",
      "across hybrid project-based builder and contractor collectives",
      "during rapid post-funding hiring sprints of 15+ roles per quarter",
      "where legacy ATS tools feel clunky and ignored by hiring managers",
      "under strict SOC2 employee onboarding/offboarding access audits",
      "for technical roles where take-home tasks get abandoned or cheated",
    ],
    outcomes: [
      "ranking candidates on verified work samples rather than keyword-stuffed CVs",
      "cutting time-to-hire in half with automated interviewer scheduling and scorecards",
      "provisioning and revoking SaaS access on day-1 and last-day automatically",
      "eliminating hourly overtime surprises through real-time shift compliance",
      "flagging contractor misclassification risks before contracts are signed",
      "building continuous evidence-based performance summaries from shipped work",
      "boosting 90-day retention through structured 30-60-90 onboarding plans",
      "automating multi-country contractor invoicing and local tax forms",
      "ensuring pay-band equity compliance across every new offer",
      "giving hiring managers mobile one-tap interview feedback workflows",
    ],
  },
  {
    domain: "Cybersecurity",
    skills: ["Go/Rust", "Cloud IAM", "AppSec", "AST/Network"],
    personas: [
      "CISO and security leads at mid-market SaaS companies",
      "DevSecOps engineers managing AWS/GCP IAM",
      "MSP IT admins securing 50+ SMB clients",
      "API security engineers protecting public endpoints",
      "healthcare IT compliance directors",
      "fintech fraud and account-takeover teams",
      "browser-extension and endpoint admins",
      "SOC tier-1 incident triage analysts",
      "startup founders preparing for first SOC2 Type II audit",
      "open-source supply-chain security maintainers",
    ],
    bottlenecks: [
      "over-privileged cloud IAM roles and leaked secrets sitting in CI logs",
      "broken object-level authorization (IDOR) bugs slipping into production APIs",
      "hundreds of unprioritized vulnerability scanner alerts without exploit context",
      "shadow AI tools receiving sensitive company source code and customer PII",
      "credential-stuffing and session-hijacking attacks bypassing weak MFA",
      "45+ days spent collecting manual screenshots for annual SOC2/ISO audits",
      "compromised third-party npm/PyPI packages executing during CI builds",
      "slow phishing and BEC invoice-fraud detection in finance inboxes",
      "unmonitored SaaS OAuth app grants accumulating across employee Google accounts",
      "lack of automated tenant-isolation and RLS policy verification on DB changes",
    ],
    contexts: [
      "for engineering-led startups without a full-time 24/7 SOC team",
      "across multi-cloud AWS, Vercel, and Supabase deployments",
      "under strict zero-trust, HIPAA, PCI-DSS, and DPDP enforcement",
      "where developers bypass clunky security gates that slow down shipping",
      "for SMBs targeted by automated ransomware and vendor-email spoofing",
      "across remote BYOD laptops accessing sensitive cloud dashboards",
      "inside fast-moving CI/CD pipelines deploying 20+ times daily",
      "for multi-tenant B2B apps where a single RLS leak risks all customers",
      "under tightening cyber-insurance renewal requirements",
      "across API-heavy microservice and webhook architectures",
    ],
    outcomes: [
      "detecting IDOR and RLS authorization regressions before PR merge",
      "auto-right-sizing cloud IAM permissions based on 30-day actual usage",
      "cutting vulnerability triage time by 85% via runtime exploitability scoring",
      "blocking unsanctioned PII uploads to external AI tools at the browser layer",
      "automating 90% of SOC2/ISO evidence collection directly from live infra",
      "revoking risky shadow SaaS OAuth grants with one click",
      "sandboxing CI build steps to block supply-chain exfiltration attempts",
      "catching vendor-impersonation BEC emails before wire transfers clear",
      "rotating leaked API keys and tokens automatically within minutes",
      "giving developers inline one-click security fixes inside their PRs",
    ],
  },
  {
    domain: "BioTech",
    skills: ["Python", "Bioinformatics", "Lab Automation", "Data Pipelines"],
    personas: [
      "wet-lab molecular biology researchers",
      "synthetic biology strain-engineering teams",
      "early-stage drug discovery computational chemists",
      "biomanufacturing fermentation process engineers",
      "genomic sequencing core facility managers",
      "CRO preclinical study coordinators",
      "CRISPR assay validation scientists",
      "academic-to-biotech translational founders",
      "biobank sample inventory technicians",
      "regulatory IND/CMC dossier writers",
    ],
    bottlenecks: [
      "experimental metadata lost across paper lab notebooks and disconnected instruments",
      "reproducibility failures from undocumented reagent lot and protocol variations",
      "weeks spent cleaning bespoke FASTQ/assay CSVs before analysis begins",
      "manual liquid-handling protocol translation across different robot vendors",
      "expensive failed fermentation batches due to late contamination or drift signals",
      "misplaced freezer samples across -80°C racks wasting months of work",
      "slow literature and patent target-validation synthesis across 100k+ papers",
      "error-prone manual assembly of FDA/EMA CMC regulatory submission tables",
      "siloed assay results blocking ML hit-to-lead prioritization models",
      "long procurement lead times and surprise stockouts of specialty reagents",
    ],
    contexts: [
      "for lean 10-person seed biotech labs sharing incubator wet-lab space",
      "under strict FDA 21 CFR Part 11 and GLP electronic audit trails",
      "across multi-instrument labs mixing legacy PCR, plate readers, and sequencers",
      "where biologists lack dedicated bioinformatics engineers on staff",
      "across multi-site CRO collaborations requiring secure data handoffs",
      "for high-throughput screening generating 50,000+ assay wells weekly",
      "under strict biosafety and chain-of-custody tracking requirements",
      "during scale-up from 1L benchtop bioreactors to 500L pilot runs",
      "for teams training proprietary protein or small-molecule ML models",
      "where every wasted experiment costs $5,000+ and 3 weeks of runway",
    ],
    outcomes: [
      "auto-ingesting raw instrument outputs into structured, queryable ELN records",
      "flagging fermentation drift and contamination 18 hours earlier",
      "translating plain-English protocols into verified liquid-handler scripts",
      "giving bench scientists no-code QC and hit-calling pipelines in minutes",
      "tracking every -80°C sample vial location and freeze-thaw cycle reliably",
      "cutting IND/CMC regulatory table compilation time by 65%",
      "unifying assay and chemical structure data to accelerate ML lead optimization",
      "linking reagent lot numbers directly to assay outcomes for instant root cause",
      "forecasting specialty lab consumable reorders before experiments stall",
      "producing Part-11 compliant audit trails automatically at zero extra clicks",
    ],
  },
  {
    domain: "E-Commerce & D2C",
    skills: ["Next.js", "Shopify/Stripe", "Analytics", "Personalization"],
    personas: [
      "bootstrapped D2C apparel and footwear brands",
      "specialty skincare and beauty founders",
      "high-ticket custom furniture merchants",
      "subscription CPG food and supplement brands",
      "cross-border marketplace multi-channel sellers",
      "B2B wholesale catalog distributors moving online",
      "vintage and recommerce consignment stores",
      "local artisan and craft collective storefronts",
      "retention and lifecycle CRM marketers",
      "influencer-seeded affiliate program managers",
    ],
    bottlenecks: [
      "30%+ apparel return rates driven by inconsistent sizing and fit anxiety",
      "rising Meta/Google CAC crushing first-order profitability without repeat buys",
      "high cart abandonment from slow checkout and surprise shipping/customs fees",
      "subscription churn spikes before month 3 from rigid pause/swap UX",
      "manual influencer gifting and broken promo-code attribution tracking",
      "outdated B2B wholesale ordering over PDF price lists and phone calls",
      "product detail pages lacking localized currency, sizing, and trust signals",
      "over-discounting sitewide instead of targeting margin-safe cohorts",
      "inventory stockouts on hero SKUs while ad campaigns keep burning budget",
      "fragmented customer support tickets across Instagram DMs, email, and WhatsApp",
    ],
    contexts: [
      "for brands doing $500k–$10M GMV on Shopify or headless Next.js stacks",
      "selling cross-border into US, EU, UK, and APAC storefronts",
      "across high-return fashion, footwear, and beauty verticals",
      "where WhatsApp and social DMs drive 40%+ of buyer questions",
      "under tightening iOS privacy and third-party cookie signal loss",
      "for heavy or fragile items where return shipping destroys margin",
      "during flash drops and BFCM traffic surges of 10x baseline",
      "for multi-SKU catalogs needing rapid localized content updates",
      "where lean 3-person ops teams handle merchandising, ads, and support",
      "under tight cash-conversion cycles and rising warehouse fees",
    ],
    outcomes: [
      "cutting size-related apparel returns by 35% with AI fit recommendations",
      "pausing ads automatically when hero SKU stock drops below 7 days cover",
      "boosting subscription retention by 28% with one-click WhatsApp/SMS swaps",
      "turning wholesale PDF buyers into self-serve B2B portal repeat accounts",
      "converting cross-border carts with guaranteed landed duties at checkout",
      "measuring true incremental creator ROI beyond coupon-code leaks",
      "unifying IG DM, WhatsApp, and order-lookup support with instant AI drafts",
      "protecting gross margin via personalized non-discount retention incentives",
      "automating instant store-credit exchanges instead of cash refunds",
      "lifting mobile PDP conversion by 20% with fast interactive bundles",
    ],
  },
  {
    domain: "Mobility & EV",
    skills: ["IoT/Telematics", "Python", "Routing", "Payments"],
    personas: [
      "urban two-wheeler and three-wheeler EV fleet operators",
      "public EV charging network CPOs",
      "corporate employee shuttle transport managers",
      "battery-swapping station operators",
      "last-mile EV delivery lease providers",
      "municipal parking and curb-space authorities",
      "used-EV dealership buyers and inspectors",
      "autonomous yard and campus shuttle operators",
      "shared micro-mobility city operations teams",
      "commercial bus electrification planners",
    ],
    bottlenecks: [
      "30% charger downtime from unmonitored OCPP faults and vandalized cables",
      "driver range anxiety and wasted deadhead miles hunting available chargers",
      "lack of standardized battery state-of-health (SoH) certification for used EVs",
      "overheating battery packs and premature cell degradation in hot climates",
      "fragmented driver payment apps across dozens of incompatible charging networks",
      "suboptimal route dispatch ignoring live payload, gradient, and AC drain",
      "idle fleet vehicles waiting hours in unscheduled maintenance queues",
      "high theft and unauthorized after-hours use of leased commercial scooters",
      "grid transformer overloads when depots plug in simultaneously",
      "inaccurate driver shift handover logs and missing pre-trip safety checks",
    ],
    contexts: [
      "in dense tropical megacities with 45°C summer ambient temperatures",
      "across mixed-OEM commercial fleets lacking unified CAN-bus telemetry",
      "where gig-economy riders lease EVs weekly on thin daily margins",
      "across multi-operator highway charging corridors with spotty cellular",
      "under municipal zero-emission fleet mandate deadlines",
      "for depot operators constrained by fixed local transformer capacity",
      "where charging hardware runs mixed OCPP 1.6 and 2.0.1 firmware",
      "across high-utilization 16-hour/day commercial delivery shifts",
      "for lenders financing EVs to drivers without credit histories",
      "under strict urban curb-parking and congestion regulations",
    ],
    outcomes: [
      "raising public EV charger uptime above 98% via automated self-healing resets",
      "generating tamper-proof 10-minute battery SoH certificates for used EVs",
      "cutting fleet energy costs by 25% with smart load-balanced depot charging",
      "predicting battery thermal and cell-imbalance faults 2 weeks early",
      "routing delivery EVs dynamically around live charger queues and range",
      "enabling seamless tap-and-charge roaming across every local CPO",
      "reducing leased-fleet maintenance downtime by 40%",
      "giving lenders real-time asset telemetry and automated EMI collection",
      "eliminating corporate shuttle empty miles via dynamic commuter pooling",
      "automating pre-shift driver safety inspections in 30 seconds on mobile",
    ],
  },
  {
    domain: "GovTech & Civic",
    skills: ["Next.js", "PostgreSQL", "Accessibility", "Audit Logs"],
    personas: [
      "municipal public-works and road-maintenance engineers",
      "city permitting and building-inspection offices",
      "public benefit and scholarship disbursement agencies",
      "local water and sanitation utility managers",
      "state procurement and RFP evaluation committees",
      "public transit planning analysts",
      "emergency 911/112 disaster response coordinators",
      "county court clerks and public-records officers",
      "public library and community center directors",
      "environmental air and noise compliance inspectors",
    ],
    bottlenecks: [
      "months-long paper building permit approvals lost between departments",
      "unaddressed citizen pothole and water-leak complaints with zero SLA tracking",
      "eligible low-income citizens missing benefits due to complex multi-form portals",
      "manual redaction of thousands of FOIA/RTI public-record PDFs",
      "unmetered municipal water pipeline leaks losing 35% of treated supply",
      "slow manual RFP vendor scoring vulnerable to compliance challenges",
      "disconnected emergency dispatch agencies unable to share live unit locations",
      "outdated, inaccessible civic portals failing WCAG screen-reader standards",
      "paper inspection clipboards requiring double data entry back at the office",
      "reactive bridge and streetlight repairs instead of predictive scheduling",
    ],
    contexts: [
      "with strict WCAG 2.1 AA accessibility and multilingual citizen support",
      "under immutable audit-log, procurement, and data-residency mandates",
      "for small municipalities lacking dedicated IT engineering staff",
      "integrating cleanly with legacy 20-year-old mainframe databases",
      "during monsoon floods, heatwaves, and peak disaster response surges",
      "across rural counties with limited broadband and mobile-only citizens",
      "under strict statutory response timelines (e.g., 15–30 day SLAs)",
      "with transparent public dashboards building community trust",
      "for zero-budget-overrun fixed-grant civic modernization programs",
      "across multi-agency county and state jurisdiction boundaries",
    ],
    outcomes: [
      "compressing building permit review cycles from 90 days to under 14 days",
      "routing citizen 311 requests automatically with live photo verification",
      "unifying multi-program benefit screening into one 5-minute mobile intake",
      "cutting FOIA/RTI document redaction time by 80% with audit trails",
      "pinpointing municipal water-main leaks early via pressure-zone analytics",
      "streamlining transparent RFP vendor scoring with complete auditability",
      "giving field inspectors offline mobile checklists that sync instantly",
      "providing multi-agency emergency coordinators a single live map",
      "making every public service portal mobile-first and WCAG accessible",
      "cutting reactive infrastructure repair costs by 30% via preventive triage",
    ],
  },
  {
    domain: "Creator Economy",
    skills: ["Next.js", "Stripe/Payouts", "Media APIs", "Analytics"],
    personas: [
      "mid-tier YouTube and podcast educators (50k–500k subs)",
      "independent newsletter and Substack writers",
      "niche B2B LinkedIn and technical content creators",
      "indie digital course and template sellers",
      "talent managers handling 15+ creator brand deals",
      "gaming streamers running multi-platform communities",
      "independent music artists managing sync licensing",
      "brand sponsorship buyers at SaaS companies",
      "podcast production agencies",
      "membership-community moderators",
    ],
    bottlenecks: [
      "untracked brand sponsorship deliverables, usage rights, and late invoice payouts",
      "audience dependency on volatile social algorithms without owned email/CRM data",
      "hours spent manually repurposing 1 long video into localized clips and posts",
      "rampant piracy and unauthorized link sharing of paid digital courses/templates",
      "opaque creator pricing benchmarks causing undercharging on brand integrations",
      "multi-creator revenue-split accounting nightmares on collaborative drops",
      "spam bots and low-signal noise drowning paid Discord/community members",
      "broken cross-platform analytics across YouTube, X, LinkedIn, and Spotify",
      "slow media-kit updates forcing manual screenshot pasting for every pitch",
      "high platform take-rates eating 30% of creator membership revenue",
    ],
    contexts: [
      "for solo creators operating as 1-person media businesses",
      "across global sponsorships involving multi-currency tax W-8/W-9 forms",
      "for technical and B2B creators monetizing high-value niche audiences",
      "across simultaneous short-form, long-form, and newsletter channels",
      "where AI-slop spam threatens authentic community trust",
      "for talent agencies managing 100+ active brand campaigns monthly",
      "during live product launches and cohort enrollment windows",
      "across mobile-first emerging-market creator ecosystems",
      "requiring instant licensing clearance for commercial brand reuse",
      "where creators need predictable recurring MRR over erratic ad sense",
    ],
    outcomes: [
      "automating sponsorship contracts, usage-rights tracking, and Net-15 payouts",
      "updating live verified media kits automatically from connected platform APIs",
      "turning long-form technical talks into high-retention multi-format assets",
      "watermarking and protecting paid digital downloads against link leaks",
      "automating transparent multi-creator revenue splits on every sale",
      "matching B2B brands with niche creators via verified buyer-intent metrics",
      "converting social followers into owned high-converting email/community members",
      "giving talent managers a single pipeline for pitches, approvals, and invoices",
      "surfacing top community member questions for next week's content",
      "protecting creator IP against unauthorized commercial voice/likeness clones",
    ],
  },
  {
    domain: "FoodTech",
    skills: ["TypeScript", "IoT", "Supply Chain", "POS Integrations"],
    personas: [
      "multi-brand cloud kitchen operators",
      "independent neighborhood restaurants and cafes",
      "commercial food-processing and bakery QA leads",
      "institutional college and corporate cafeteria caterers",
      "specialty coffee and craft beverage roasters",
      "direct-from-farm meat and seafood cold-chain brands",
      "hospital nutrition and therapeutic meal kitchens",
      "packaged CPG snack founders scaling retail",
      "food-waste recovery and surplus marketplaces",
      "FSSAI/FDA food-safety compliance auditors",
    ],
    bottlenecks: [
      "25–30% aggregator commission fees eroding dine-in and delivery margins",
      "18% daily kitchen ingredient waste from inaccurate prep-forecasting",
      "unreconciled discrepancies between delivery-app payouts, discounts, and POS",
      "manual paper HACCP temperature and allergen logs risking audit shutdowns",
      "recipe cost drift when wholesale produce prices spike 40% overnight",
      "slow order-handoff bottlenecks packing multi-brand cloud-kitchen bags",
      "allergen and cross-contamination errors in high-volume institutional meals",
      "lack of shelf-life and batch-recall traceability for packaged CPG runs",
      "high staff turnover requiring constant retraining on kitchen SOPs",
      "poor visibility into which menu items actually lose money after packaging",
    ],
    contexts: [
      "during chaotic 7–9 PM dinner peaks across 4 delivery aggregators",
      "for multi-outlet restaurant chains operating with thin 8% EBITDA margins",
      "under strict FSSAI, FDA FSMA 204, and allergen-labeling mandates",
      "in commissary kitchens supplying 20+ spokes daily",
      "across perishable fresh-prep workflows with 24-hour shelf lives",
      "where kitchen staff speak diverse regional languages",
      "for CPG brands scaling from local farmers markets to 200+ retail stores",
      "across college campuses serving 5,000+ subsidized meals per day",
      "where legacy POS hardware lacks modern webhook inventory sync",
      "in cold-chain protein and seafood distribution",
    ],
    outcomes: [
      "cutting kitchen food waste by 35% with AI daily prep-sheet forecasting",
      "reconciling every aggregator commission, promo, and dispute automatically",
      "alerting chefs instantly when ingredient price spikes break dish margins",
      "replacing paper HACCP clipboards with automated sensor & photo logs",
      "routing surplus end-of-day meals safely to verified local buyers",
      "ensuring 100% allergen verification on hospital and campus meal trays",
      "providing instant lot-level FSMA batch recall traceability in 60 seconds",
      "converting repeat aggregator customers into commission-free direct orders",
      "cutting cloud-kitchen bag packing errors below 0.5%",
      "training new line cooks via visual 60-second multilingual step cards",
    ],
  },
  {
    domain: "Manufacturing & Industry 4.0",
    skills: ["Python", "Computer Vision", "PLC/MQTT", "Analytics"],
    personas: [
      "precision CNC machine-shop owners",
      "injection-molding and packaging plant managers",
      "SMT electronics PCB assembly QA engineers",
      "textile and garment factory floor supervisors",
      "preventive-maintenance reliability engineers",
      "custom sheet-metal fabrication estimators",
      "automotive tier-2/3 component suppliers",
      "pharmaceutical blister-pack line supervisors",
      "warehouse forklift and safety compliance officers",
      "hardware startup DFM and contract-manufacturing leads",
    ],
    bottlenecks: [
      "unplanned spindle and press breakdowns halting production lines for 12+ hours",
      "3-day quoting turnaround on custom CAD/STEP RFQ drawings losing orders",
      "micro-defects escaping manual end-of-line human visual inspection",
      "OEE (Overall Equipment Effectiveness) tracked on end-of-shift paper tallies",
      "15% raw-material scrap rates from drift in machine temperature and pressure",
      "lack of live work-in-progress visibility across 12-step job-shop floor routing",
      "delayed root-cause tracing between raw-material batches and field failures",
      "missed PPE, forklift near-miss, and lockout-tagout safety violations",
      "clunky ERP-to-shop-floor scheduling causing constant rush-order firefighting",
      "tribal knowledge loss as senior machinists and maintenance techs retire",
    ],
    contexts: [
      "in SME factories running 15-year-old CNCs/PLCs without native cloud APIs",
      "under strict ISO 9001, IATF 16949, and aerospace AS9100 traceability",
      "across high-mix low-volume custom job shops quoting 50+ parts daily",
      "in dusty, high-vibration, or low-Wi-Fi industrial shop floors",
      "where downtime costs $2,000+ per hour in missed OEM delivery penalties",
      "for contract manufacturers onboarding hardware startups rapidly",
      "across multi-shift 24/6 operations with inconsistent handovers",
      "under tight customer tolerances below 50 microns",
      "where operators need simple visual touchscreen or voice interfaces",
      "for factories trying to cut scrap and energy intensity simultaneously",
    ],
    outcomes: [
      "predicting bearing and motor failures 10 days early via vibration/current",
      "generating accurate custom CAD/STEP machining quotes in under 3 minutes",
      "catching surface and solder defects inline at line speed via edge vision",
      "delivering live automated OEE dashboards without replacing legacy PLCs",
      "cutting raw-material scrap by 30% through real-time parameter drift alerts",
      "giving buyers live job-shop WIP milestone tracking per serial number",
      "automating instant lot-to-serial genealogy for OEM quality audits",
      "reducing forklift and PPE floor safety incidents with real-time alerts",
      "capturing senior technician troubleshooting into searchable repair guides",
      "optimizing job-shop machine scheduling to boost on-time delivery above 97%",
    ],
  },
  {
    domain: "InsurTech",
    skills: ["TypeScript", "Python", "Document AI", "Actuarial/Risk"],
    personas: [
      "independent commercial P&C insurance brokers",
      "auto and fleet claims adjusters",
      "health-insurance TPA cashless-desk teams",
      "SMB cyber-insurance underwriters",
      "marine cargo and transit risk managers",
      "parametric weather and travel claims teams",
      "workers-compensation return-to-work coordinators",
      "mortgage title and escrow compliance officers",
      "group employee-benefits HR administrators",
      "specialty warranty and device-protection ops teams",
    ],
    bottlenecks: [
      "manual re-keying of 40-page ACORD and loss-run PDFs across 8 carrier portals",
      "14-day auto and property claim cycles stalled waiting on field adjusters",
      "inflated repair estimates and duplicate invoice fraud slipping past review",
      "coverage gaps hidden in dense policy exclusions discovered only at claim time",
      "slow manual certificate-of-insurance (COI) verification for subcontractors",
      "high customer churn at renewal due to generic, unpersonalized quotes",
      "static annual cyber-risk questionnaires ignoring live external attack surfaces",
      "delayed hospital cashless pre-authorization approvals hurting patient trust",
      "manual subrogation recovery tracking leaving recoverable payouts uncollected",
      "inability to underwrite profitable micro-policies due to $40+ admin costs",
    ],
    contexts: [
      "across fragmented legacy carrier APIs and email-based submissions",
      "during catastrophic weather events spiking claim volume 20x overnight",
      "under strict state insurance department and IRDAI/NAIC audit rules",
      "for mid-sized brokers competing against national roll-up giants",
      "where policyholders expect 5-minute mobile self-service claims",
      "across multi-vehicle commercial trucking and delivery fleets",
      "for high-frequency low-ticket gadget, travel, and parcel protection",
      "under strict HIPAA/PII protection for medical claim records",
      "where policy language varies across 50+ regional jurisdictions",
      "for embedded insurance offered inside SaaS and e-commerce checkouts",
    ],
    outcomes: [
      "extracting loss runs and comparing carrier policy exclusions side-by-side in 60s",
      "settling minor auto and property claims in under 2 hours from phone photos",
      "flagging duplicate billing and repair-estimate inflation automatically",
      "automating subcontractor COI compliance checks before site entry",
      "accelerating hospital cashless approvals from 6 hours to 15 minutes",
      "monitoring insured SMBs continuously to price cyber coverage dynamically",
      "cutting policy admin costs by 75% to make micro-insurance viable",
      "recovering 30% more subrogation payouts via automated demand packages",
      "surfacing renewal coverage gaps 60 days early for broker outreach",
      "embedding instant 1-click transit/warranty protection at B2B checkout",
    ],
  },
  {
    domain: "Space & Defense",
    skills: ["Python", "GIS/SAR", "Rust/C++", "Zero-Trust"],
    personas: [
      "maritime illegal-fishing and dark-vessel analysts",
      "small-sat constellation mission planners",
      "drone-corridor BVLOS airspace compliance leads",
      "defense supply-chain CMMC compliance managers",
      "wildfire and pipeline encroachment satellite analysts",
      "GNSS-denied autonomous navigation engineers",
      "orbital debris and conjunction-warning operators",
      "critical-infrastructure RF spectrum monitors",
      "defense dual-use hardware procurement officers",
      "polar and remote-offshore comms network engineers",
    ],
    bottlenecks: [
      "petabytes of raw EO/SAR satellite imagery sitting unanalyzed for days",
      "delayed orbital conjunction alerts forcing manual collision avoidance plans",
      "fragmented airspace NOTAM and BVLOS waiver approvals stalling commercial drones",
      "complex NIST 800-171 / CMMC audit prep locking out agile SME hardware suppliers",
      "GPS spoofing and jamming disrupting commercial maritime and drone routes",
      "weeks lost manually fusing multi-sensor AIS, SAR, and optical feeds",
      "unoptimized ground-station pass scheduling wasting 40% satellite downlink time",
      "slow manual change-detection across 10,000+ km of pipelines and borders",
      "lack of verifiable origin provenance for dual-use aerospace components",
      "brittle onboard flight software updates risking bricked remote assets",
    ],
    contexts: [
      "under strict ITAR, FedRAMP, and air-gapped security boundaries",
      "for commercial earth-observation teams serving agriculture and insurance",
      "across cloud-covered and night-time regions requiring SAR fusion",
      "under tight onboard SWaP (size, weight, and power) edge limits",
      "for dual-use startups selling to both commercial utilities and defense",
      "across congested LEO orbital shells with thousands of active satellites",
      "in contested RF environments with intermittent satellite backhaul",
      "for small aerospace suppliers with under 50 employees",
      "during rapid disaster-response windows needing <2-hour tasking-to-insight",
      "across multi-vendor drone fleets operating beyond visual line of sight",
    ],
    outcomes: [
      "detecting dark vessels and pipeline encroachments within 20 minutes of pass",
      "optimizing multi-ground-station scheduling to double daily payload downlink",
      "automating CMMC / NIST compliance evidence for agile hardware suppliers",
      "delivering resilient visual-inertial navigation during GPS-denied flights",
      "automating BVLOS corridor risk modeling and airspace deconfliction",
      "fusing optical, SAR, and RF telemetry into one searchable geospatial timeline",
      "scoring orbital conjunction maneuvers automatically to save propellant",
      "verifying tamper-proof component provenance across tier-3 aerospace vendors",
      "running onboard edge inference to downlink only high-value anomaly crops",
      "cutting satellite tasking-to-insight latency from 48 hours to under 1 hour",
    ],
  },
  {
    domain: "ElderCare",
    skills: ["React Native", "Voice AI", "IoT/BLE", "HIPAA"],
    personas: [
      "sandwich-generation adult children caring for aging parents remotely",
      "assisted-living facility nursing directors",
      "home-care aide staffing agency coordinators",
      "geriatric physical and cognitive therapists",
      "memory-care and dementia support families",
      "senior-living transportation and errand coordinators",
      "independent seniors living alone at home",
      "post-stroke home rehabilitation clinicians",
      "medicare/elder-benefits navigation social workers",
      "geriatric primary-care polypharmacy pharmacists",
    ],
    bottlenecks: [
      "unnoticed nighttime falls or bathroom inactivity going undetected for hours",
      "confusion managing 8+ daily medications with frequent dangerous interactions",
      "zero visibility for remote adult children into daily home-aide visit quality",
      "severe chronic loneliness and cognitive decline in solo-living seniors",
      "elder-targeted phone scams and fraudulent bank transfers draining savings",
      "45% annual home-caregiver turnover causing missed shifts and burnout",
      "complex, intimidating touchscreen apps unusable for seniors with tremor/low vision",
      "missed early signs of UTI, dehydration, or gait deterioration between doctor visits",
      "fragmented medical, legal power-of-attorney, and advance-directive records",
      "delayed urgent transport to clinic appointments in suburban areas",
    ],
    contexts: [
      "without invasive bedroom cameras that violate senior dignity and privacy",
      "for seniors uncomfortable with smartphones who prefer voice or TV/landline",
      "when family caregivers live in different cities or time zones",
      "under strict HIPAA and financial elder-abuse protection standards",
      "across multilingual households and culturally diverse care routines",
      "for seniors experiencing early-stage MCI or mild dementia",
      "within budget-conscious middle-class families paying out of pocket",
      "across understaffed assisted-living communities with 1:15 aide ratios",
      "during critical 60-day transitions from hospital back to home",
      "for solo seniors without nearby family support networks",
    ],
    outcomes: [
      "detecting falls and gait changes passively via non-camera ambient sensors",
      "giving remote families one calm daily summary of care visits and vitals",
      "intercepting phone and text financial scams in real time before losses",
      "delivering warm voice-first companionship and medication reminders",
      "flagging subtle dehydration or mobility drops days before ER visits",
      "simplifying caregiver shift handovers and matching reliable local aides",
      "coordinating safe door-through-door clinic rides with live family updates",
      "organizing medical directives, meds, and doctors in one shared family vault",
      "flagging dangerous polypharmacy drug interactions automatically",
      "preserving senior independence at home 2+ years longer safely",
    ],
  },
  {
    domain: "TravelTech",
    skills: ["Next.js", "GDS/Booking APIs", "Payments", "Maps"],
    personas: [
      "corporate travel managers at mid-sized firms",
      "boutique adventure and eco-tour operators",
      "independent travel advisors and itinerary curators",
      "regional boutique hotels and homestay hosts",
      "group student and conference travel planners",
      "bleisure and digital-nomad remote workers",
      "airport ground-transfer and lounge coordinators",
      "cross-border visa and entry-compliance specialists",
      "accessible-travel mobility planners",
      "local culinary and cultural experience hosts",
    ],
    bottlenecks: [
      "hours spent rebuilding broken itineraries manually when flights cancel",
      "hidden corporate travel policy violations and out-of-policy expense leaks",
      "20% OTA commission fees draining margin from independent boutique properties",
      "fragmented group split-payments and last-minute rooming-list changes",
      "sudden visa, transit-permit, and entry-rule surprises stranding travelers",
      "lack of verified wheelchair-accessibility details for hotels and transit",
      "generic cookie-cutter AI itineraries recommending closed or tourist-trap spots",
      "slow WhatsApp/PDF quoting taking boutique tour operators 3 days to send",
      "untracked supplier payouts across dozens of local drivers and guides",
      "inability to compare total door-to-door trip cost and CO2 accurately",
    ],
    contexts: [
      "for multi-city group trips with 10–50 travelers joining from different hubs",
      "during peak weather disruptions and cascading airline delays",
      "across fragmented local activity operators lacking real-time inventory APIs",
      "for remote teams planning quarterly 40-person company offsites",
      "under strict corporate duty-of-care and VAT receipt reclaim rules",
      "for travelers with specific dietary, sensory, or mobility requirements",
      "across emerging destinations where cash and local guides dominate",
      "for solo advisors competing against giant consumer OTAs on service",
      "with multi-currency bookings and instant refund/rebooking expectations",
      "for eco-conscious travelers and companies tracking trip emissions",
    ],
    outcomes: [
      "rebooking disrupted flights, transfers, and hotels automatically in minutes",
      "turning complex custom tour quotes into interactive 1-click booking links",
      "automating group split-payments, passports, and rooming lists cleanly",
      "cutting corporate travel leakage by 18% with painless policy guardrails",
      "verifying real-time visa and transit requirements per passport automatically",
      "providing verified step-free accessibility audits for properties and routes",
      "driving commission-free direct repeat bookings for boutique hotels",
      "automating VAT/GST travel receipt capture straight into accounting",
      "matching remote-team offsites to vetted venues with guaranteed fiber Wi-Fi",
      "settling local guide and driver payouts instantly upon trip completion",
    ],
  },
  {
    domain: "Gaming & Media",
    skills: ["TypeScript", "WebGL/WebGPU", "Realtime", "Audio/Video"],
    personas: [
      "indie 3–10 person game studios",
      "UGC creator-world developers (Roblox/UEFN)",
      "esports grassroots tournament organizers",
      "localizing narrative RPG and visual-novel teams",
      "independent animation and VFX micro-studios",
      "interactive live-event and tabletop RPG platforms",
      "game live-ops and economy-balancing designers",
      "playtest and QA community managers",
      "indie game publishers scouting early prototypes",
      "educational serious-game studios",
    ],
    bottlenecks: [
      "in-game virtual economy hyperinflation and bot farming ruining player retention",
      "expensive, slow multi-language localization breaking UI layouts and lore",
      "toxic voice/text lobbies driving away 40% of new players in week 1",
      "manual esports bracket management, smurf detection, and prize payouts",
      "weeks lost organizing unstructured playtest video feedback and crash logs",
      "brittle netcode and state-desync bugs only surfacing at 1,000+ concurrent players",
      "fragmented asset pipelines between Blender, Unity/Unreal, and version control",
      "low organic discovery for quality indie demos buried on crowded storefronts",
      "slow manual lip-sync, foley, and multi-character dialogue iteration",
      "high server hosting costs from idle dedicated game instances",
    ],
    contexts: [
      "for cross-platform web, mobile, and PC indie releases on tight budgets",
      "in competitive multiplayer titles plagued by smurfs and voice toxicity",
      "across 12+ localized languages including CJK and RTL scripts",
      "for live-service games shipping weekly balance patches and seasonal events",
      "with lean 4-person studios lacking dedicated backend/DevOps engineers",
      "across high-concurrency weekend tournament spikes",
      "where player-generated mods and custom maps drive long-term retention",
      "for browser-native WebGPU multiplayer experiences needing zero installs",
      "under strict COPPA/age-appropriate safety rules for teen communities",
      "during rapid 48-hour game-jam-to-vertical-slice validation sprints",
    ],
    outcomes: [
      "simulating 100,000 player sessions to catch economy exploits pre-launch",
      "catching voice/chat toxicity in real time with context-aware moderation",
      "auto-localizing dialogue with lore memory and live UI overflow previews",
      "syncing playtest screen recordings directly to timestamped crash logs",
      "running automated bracket seeding, anti-smurf checks, and instant payouts",
      "scaling multiplayer game servers elastically to zero when lobbies empty",
      "generating production-ready lip-sync and spatial audio passes in minutes",
      "flagging netcode desync and frame-time spikes per hardware tier automatically",
      "connecting verified indie playable demos directly to curated playtesters",
      "simplifying large binary asset versioning for distributed art teams",
    ],
  },
  {
    domain: "Retail & Commerce Ops",
    skills: ["TypeScript", "POS APIs", "Inventory AI", "Payments"],
    personas: [
      "multi-store specialty apparel boutiques",
      "neighborhood pharmacy and wellness chains",
      "local electronics and appliance dealers",
      "kirana and independent grocery store owners",
      "pop-up and weekend market retail brands",
      "eyewear and optical retail franchises",
      "hardware and building-supply store managers",
      "bookstore and stationery chain buyers",
      "omni-channel jewelry showroom operators",
      "duty-free and airport kiosk retailers",
    ],
    bottlenecks: [
      "shelf stockouts on fast-moving SKUs while slow stock ties up 40% cash",
      "manual barcode sticker printing and supplier invoice entry taking 4 hours daily",
      "in-store staff unable to locate nearby branch stock for out-of-size shoppers",
      "shrinkage and cashier override leakage hidden in end-of-day register closes",
      "disconnected in-store POS loyalty from WhatsApp and online repeat offers",
      "slow manual physical stock audits requiring full weekend store closures",
      "inaccurate vendor rebate and damaged-goods credit-note tracking",
      "long checkout queues during weekend rush on clunky legacy desktop terminals",
      "unoptimized store staff shift schedules mismatched to hourly footfall",
      "manual markdown pricing guessing losing margin on seasonal clearance",
    ],
    contexts: [
      "across 5–50 retail outlets operating on tight working-capital budgets",
      "for offline-resilient tablet POS checkouts in basement or mall dead-zones",
      "with high SKU turnover exceeding 10,000 active barcodes",
      "during festive weekend surges where queue wait times kill conversion",
      "where store clerks have minimal technical training and high turnover",
      "across cash, UPI, card, and buy-online-pickup-in-store (BOPIS) flows",
      "for franchisees balancing central brand pricing with local vendor buys",
      "under strict GST/VAT batch-level expiry and warranty serial tracking",
      "where suppliers still send handwritten or WhatsApp image invoices",
      "across hybrid showroom-plus-local-delivery neighborhood commerce",
    ],
    outcomes: [
      "automating supplier purchase orders from live sell-through velocity",
      "turning supplier invoice photos into instant GRN inventory updates",
      "enabling instant cross-branch stock transfers and endless-aisle checkout",
      "flagging abnormal register voids and shrinkage patterns daily",
      "converting walk-in UPI/card shoppers into automated WhatsApp repeat buyers",
      "cutting cycle-count inventory audits from 2 days to 45 minutes via mobile scan",
      "tracking every supplier rebate and expiry credit note automatically",
      "matching store staff shifts directly to predicted hourly foot-traffic curves",
      "recommending margin-optimal seasonal markdowns SKU by SKU",
      "syncing online storefront stock with physical shelves in under 10 seconds",
    ],
  },
  {
    domain: "Construction & Architecture",
    skills: ["TypeScript", "BIM/CAD", "Mobile Offline", "Computer Vision"],
    personas: [
      "commercial general-contractor site superintendents",
      "MEP (mechanical, electrical, plumbing) subcontractors",
      "residential architectural and interior design studios",
      "structural safety and concrete-QA field engineers",
      "ready-mix concrete and aggregate fleet dispatchers",
      "quantity surveyors and BOQ cost estimators",
      "civil infrastructure bridge and road contractors",
      "solar and telecom tower civil erection crews",
      "precast and modular prefab factory coordinators",
      "safety EHS officers managing multi-contractor sites",
    ],
    bottlenecks: [
      "costly rework from crews building off outdated 2D PDF blueprint revisions",
      "untracked change orders and verbal site instructions turning into legal disputes",
      "idle crane and concrete-pump hours waiting on delayed ready-mix deliveries",
      "weeks spent manually measuring BOQ quantities from architectural CAD sheets",
      "missing rebar, curing, and compaction QA sign-off photos before pours",
      "subcontractor billing disputes over unverified percent-complete claims",
      "delayed RFI responses between field superintendents and structural engineers",
      "unmonitored scaffolding, trench, and harness safety compliance gaps",
      "material theft and untracked cement/steel consumption across sub-sites",
      "fragmented snag-list punch items tracked in blurry WhatsApp group chats",
    ],
    contexts: [
      "on active multi-story concrete sites with zero cellar Wi-Fi connectivity",
      "across 20+ specialty subcontractors sharing one compressed master schedule",
      "under strict liquidated-damages delay penalties and RERA/OSHA audits",
      "for mid-sized builders lacking enterprise $100k BIM software teams",
      "across multilingual site foremen and migrant trade crews",
      "where every concrete pour error costs $50,000+ in demolition rework",
      "for fast-track commercial interior fit-outs with 60-day handovers",
      "across distributed highway and pipeline linear job sites",
      "during pre-construction tender bidding with 72-hour quote deadlines",
      "where project owners demand weekly photographic progress proof for bank draws",
    ],
    outcomes: [
      "pinning RFIs, punch items, and photo logs straight onto versioned blueprints",
      "turning CAD/PDF drawings into structured BOQ cost takeoffs in minutes",
      "tracking ready-mix concrete trucks and pour windows live to cut idle cranes",
      "automating geo-tagged rebar and waterproofing QA checklists before sign-off",
      "documenting change-order approvals on-site with instant owner sign-off",
      "verifying subcontractor progress invoices against timestamped visual proof",
      "flagging missing PPE and fall-hazard zones from existing site CCTV",
      "reconciling daily steel, cement, and Diesel deliveries against BOQ budgets",
      "cutting punch-list handover closeout time by 60% with automated snag routing",
      "delivering weekly automated drone/360° progress-vs-schedule reports",
    ],
  },
  {
    domain: "Media & Journalism",
    skills: ["Next.js", "Audio/Video AI", "Search/RAG", "Subscriptions"],
    personas: [
      "independent investigative newsrooms",
      "local city and hyperlocal digital publishers",
      "B2B trade-magazine editorial teams",
      "documentary filmmakers and archival researchers",
      "podcast networks managing 20+ weekly shows",
      "fact-checking desks during election cycles",
      "scientific and policy research communicators",
      "sports beat reporters covering live matches",
      "regional-language digital news startups",
      "photojournalists and wire-agency contributors",
    ],
    bottlenecks: [
      "weeks spent transcribing and cross-referencing 10,000-page leaked/FOIA PDFs",
      "reader ad-blocker revenue collapse with 92% bounce on metered paywalls",
      "synthetic deepfakes and manipulated viral clips overwhelming fact-check desks",
      "manual multi-language translation delaying regional news coverage by hours",
      "lost licensing royalties when news clips and photos get scraped without credit",
      "slow manual clipping and timestamped highlight assembly for live broadcasts",
      "audience fatigue from clickbait pushing readers away from deep reporting",
      "unsearchable 15-year audio/video archives sitting idle on cold storage",
      "high subscriber churn after single-story impulse sign-ups",
      "lack of transparent source-provenance badges for trustworthy reporting",
    ],
    contexts: [
      "for lean 10-person investigative teams competing with legacy conglomerates",
      "during fast-breaking news cycles requiring verification within 15 minutes",
      "under strict source-protection confidentiality and zero-leak security",
      "across bilingual and vernacular audiences underserved by English press",
      "for niche B2B trade publications monetizing high-value $500/yr readers",
      "with multimedia storytelling combining audio, maps, and primary documents",
      "across decentralized freelancer stringer networks filing from mobile",
      "under tightening AI-crawler content licensing and copyright disputes",
      "for public-interest nonprofits relying on reader memberships and grants",
      "where trust depends on verifiable primary-source citations",
    ],
    outcomes: [
      "indexing 100k+ FOIA documents into entity-linked timelines in minutes",
      "verifying video/audio provenance and detecting deepfake splicing rapidly",
      "converting archival footage into searchable, licensable clip libraries",
      "personalizing reader paywall offers around topic affinity to double conversions",
      "automating accurate regional-language newsroom translation with style guides",
      "generating live match and hearing transcripts with speaker attribution",
      "packaging verified primary-source citations alongside every published claim",
      "blocking unauthorized AI scraper bots while metering licensed API access",
      "turning long investigative series into interactive audio and newsletter briefs",
      "cutting subscriber churn by 30% with curated weekly deep-dive digests",
    ],
  },
  {
    domain: "Sports & FitnessTech",
    skills: ["React Native", "Computer Vision", "Wearables API", "Payments"],
    personas: [
      "independent boutique fitness and Pilates studios",
      "youth cricket, football, and tennis academy coaches",
      "marathon and endurance running club organizers",
      "sports physical therapists and ACL rehab clinics",
      "collegiate athletic strength-and-conditioning staffs",
      "padel, pickleball, and turf court facility owners",
      "combat-sports and martial-arts gym operators",
      "amateur weekend league commissioners",
      "online personal trainers managing 80+ remote clients",
      "golf and biomechanical swing-analysis coaches",
    ],
    bottlenecks: [
      "empty off-peak court and studio slots draining 35% of monthly facility rent",
      "high member churn at month 2 due to zero visible progress tracking",
      "manual WhatsApp court booking, split payments, and rainout rescheduling",
      "expensive $20k biomechanics lab cameras inaccessible to grassroots academies",
      "unmonitored youth athlete overtraining causing preventable ACL/shoulder injuries",
      "hours spent manually writing repetitive weekly check-ins for online clients",
      "messy spreadsheet tournament fixtures, player stats, and referee payouts",
      "fragmented wearable data (Garmin, Apple, Whoop) ignored by local coaches",
      "missed membership auto-renewal failures and awkward front-desk collections",
      "inability for amateur athletes to build verified highlight reels for scouts",
    ],
    contexts: [
      "for neighborhood turf and studio owners running on single-operator budgets",
      "using single-smartphone camera angles on outdoor courts and pitches",
      "across high-humidity outdoor academies with limited power and Wi-Fi",
      "for hybrid trainers coaching clients remotely across time zones",
      "during weekend amateur tournaments hosting 64+ teams simultaneously",
      "where members book impulsively via mobile in under 30 seconds",
      "across youth sports where parents expect transparent safety and progress logs",
      "for multi-coach studios tracking trainer utilization and per-class margin",
      "integrating cleanly with Apple Health, Garmin, and Strava APIs",
      "where community leaderboards and partner matching drive retention",
    ],
    outcomes: [
      "filling off-peak courts with dynamic pricing and automated player-level matching",
      "analyzing bowling, swing, and running biomechanics from a single phone video",
      "flagging acute-to-chronic workload spikes early to prevent youth injuries",
      "automating WhatsApp/mobile booking, split-pay, and waitlist backfill",
      "unifying Garmin/Apple wearable recovery metrics into one coach dashboard",
      "generating automated highlight reels and verified stats from match footage",
      "cutting online trainer check-in admin time by 70% with smart form summaries",
      "lifting 90-day gym retention by 25% through milestone progress visuals",
      "running seamless knockout brackets, live scores, and referee payouts",
      "recovering failed recurring memberships automatically without front-desk friction",
    ],
  },
  {
    domain: "PetTech & Home Services",
    skills: ["Next.js", "React Native", "Scheduling", "Payments"],
    personas: [
      "independent veterinary clinics and mobile vets",
      "neighborhood pet grooming, boarding, and daycare centers",
      "residential HVAC, plumbing, and electrical service owners",
      "solo home-cleaning and deep-sanitization crews",
      "landscape, pool, and lawn-care route operators",
      "appliance-repair technician networks",
      "dog-walking and certified pet-sitter collectives",
      "pest-control and termite-inspection franchises",
      "specialty pet nutrition and prescription diet brands",
      "home-security and smart-lock installation pros",
    ],
    bottlenecks: [
      "missed incoming service phone calls while techs are on ladders or with pets",
      "inefficient technician routing wasting 90 minutes per van daily in traffic",
      "paper vet vaccination cards and fragmented allergy/diet records across clinics",
      "high appointment no-shows and awkward on-site cash/invoice chasing",
      "lack of transparent live ETA and technician photo proof for busy homeowners",
      "manual good-better-best estimate quoting stalling approvals at the doorstep",
      "untracked recurring seasonal maintenance contracts slipping unrenewed",
      "pet boarding anxiety when owners get zero structured daily updates",
      "inventory stockouts on van truck parts forcing costly second return visits",
      "difficulty verifying background checks and licensing for solo home pros",
    ],
    contexts: [
      "for 2–15 van local service operators competing against national aggregators",
      "where customers expect Uber-like live arrival tracking and instant card/UPI pay",
      "across recurring weekly/monthly neighborhood route density",
      "for busy dual-income pet parents willing to pay for trusted preventative care",
      "with rugged mobile UX usable by technicians wearing gloves outdoors",
      "across seasonal weather surges (summer AC failures, spring lawn growth)",
      "where 60% of high-margin jobs come from missed-call text-back leads",
      "under municipal contractor licensing, pet-vaccination, and insurance rules",
      "for mobile vets and groomers operating out of retrofitted vans",
      "where word-of-mouth neighborhood referrals drive lowest CAC",
    ],
    outcomes: [
      "answering missed service calls via instant SMS/voice AI booking within 15 seconds",
      "optimizing multi-van neighborhood routes to fit 2 more paid jobs per day",
      "delivering live Uber-style tech ETA links and instant tap-to-pay invoices",
      "presenting visual good-better-best repair quotes that boost ticket size 25%",
      "giving pet parents structured vet records and one-tap boarding photo updates",
      "automating seasonal HVAC, pest, and vet-booster renewal bookings",
      "tracking truck-stock parts per van to eliminate second-trip return visits",
      "cutting grooming/vet appointment no-shows by 50% with automated deposits",
      "verifying technician background, license, and insurance badges automatically",
      "turning completed jobs into verified Google/neighborhood review referrals",
    ],
  },
];

// 30 domains * 10 personas * 10 bottlenecks * 10 contexts * 10 outcomes = 300,000 (3 lakh) unique problems
export const PROBLEMS_PER_DOMAIN = 10 * 10 * 10 * 10; // 10,000
export const TOTAL_PROBLEMS = DOMAIN_BLUEPRINTS.length * PROBLEMS_PER_DOMAIN; // 300,000
export const PROBLEM_DOMAINS = DOMAIN_BLUEPRINTS.map((d) => d.domain);

// Coprime strides so consecutive browse cards span all 30 domains, personas, bottlenecks, contexts & outcomes
const DOMAIN_COUNT_STRIDE = 17; // gcd(17, 30) === 1
const PB_STRIDE = 37; // gcd(37, 100) === 1 — visits all 100 (persona, bottleneck) pairs before repeating
const CO_STRIDE = 17; // gcd(17, 100) === 1 — visits all 100 (context, outcome) pairs per (p, b)

const STAGES: ProblemDifficulty[] = ["IDEA", "MVP", "BETA"];

function capitalize(str: string): string {
  return str ? str.charAt(0).toUpperCase() + str.slice(1) : str;
}

function buildProblem(
  domainIdx: number,
  pIdx: number,
  bIdx: number,
  cIdx: number,
  oIdx: number,
): ProblemStatement {
  const bp = DOMAIN_BLUEPRINTS[domainIdx];
  const numericId =
    domainIdx * PROBLEMS_PER_DOMAIN +
    pIdx * 1000 +
    bIdx * 100 +
    cIdx * 10 +
    oIdx +
    1;
  const persona = bp.personas[pIdx];
  const bottleneck = bp.bottlenecks[bIdx];
  const context = bp.contexts[cIdx];
  const outcome = bp.outcomes[oIdx];

  const stage = STAGES[(pIdx + bIdx + cIdx + oIdx) % STAGES.length];
  const shortPersona = capitalize(persona);
  const shortBottleneck = bottleneck.split(" ").slice(0, 7).join(" ");
  const title = `${shortPersona}: ${shortBottleneck}`;
  const statement = `${capitalize(persona)} face ${bottleneck} ${context}. A focused startup solution can solve this by ${outcome}.`;

  return {
    id: `PROB-${String(numericId).padStart(6, "0")}`,
    numericId,
    domain: bp.domain,
    stage,
    title: title.length > 105 ? `${title.slice(0, 102)}...` : title,
    persona,
    bottleneck,
    context,
    outcome,
    statement,
    skills: bp.skills,
  };
}

export function getProblemById(rawId: number | string): ProblemStatement | null {
  const num =
    typeof rawId === "number"
      ? rawId
      : Number(String(rawId).replace(/^PROB-/i, "").trim());
  if (!Number.isInteger(num) || num < 1 || num > TOTAL_PROBLEMS) return null;

  const zeroBased = num - 1;
  const domainIdx = Math.floor(zeroBased / PROBLEMS_PER_DOMAIN);
  let rem = zeroBased % PROBLEMS_PER_DOMAIN;
  const pIdx = Math.floor(rem / 1000);
  rem %= 1000;
  const bIdx = Math.floor(rem / 100);
  rem %= 100;
  const cIdx = Math.floor(rem / 10);
  const oIdx = rem % 10;

  return buildProblem(domainIdx, pIdx, bIdx, cIdx, oIdx);
}

export interface ProblemQueryOptions {
  domain?: string;
  stage?: ProblemDifficulty | "ALL";
  q?: string;
  page?: number;
  pageSize?: number;
}

export interface ProblemQueryResult {
  items: ProblemStatement[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

function buildTokenMasks(items: string[], tokens: string[]): number[] {
  return items.map((item) => {
    const lower = item.toLowerCase();
    let mask = 0;
    for (let t = 0; t < tokens.length; t++) {
      if (lower.includes(tokens[t])) {
        mask |= 1 << t;
      }
    }
    return mask;
  });
}

export function queryProblems(opts: ProblemQueryOptions = {}): ProblemQueryResult {
  const pageSize = Math.max(1, Math.min(48, opts.pageSize ?? 24));
  const requestedPage = Math.max(1, Math.floor(opts.page ?? 1));
  const stageFilter = opts.stage && opts.stage !== "ALL" ? opts.stage : null;
  const rawQuery = (opts.q || "").trim();

  // Direct ID lookup (e.g. "PROB-042187" or "42187")
  if (/^(?:prob-)?\d{1,6}$/i.test(rawQuery)) {
    const single = getProblemById(rawQuery);
    if (
      single &&
      (!opts.domain || opts.domain === "ALL" || single.domain === opts.domain) &&
      (!stageFilter || single.stage === stageFilter)
    ) {
      return { items: [single], total: 1, page: 1, pageSize, totalPages: 1 };
    }
    return { items: [], total: 0, page: 1, pageSize, totalPages: 0 };
  }

  const tokens = rawQuery
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 12);
  const targetMask = tokens.length > 0 ? (1 << tokens.length) - 1 : 0;

  const domainIndices =
    opts.domain && opts.domain !== "ALL"
      ? DOMAIN_BLUEPRINTS.map((bp, i) => (bp.domain === opts.domain ? i : -1)).filter(
          (i) => i >= 0,
        )
      : DOMAIN_BLUEPRINTS.map((_, i) => i);

  // Fast unfiltered path: O(pageSize) using bijective coprime stride so every card is distinct
  if (tokens.length === 0 && !stageFilter) {
    const total = domainIndices.length * PROBLEMS_PER_DOMAIN;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const page = Math.min(requestedPage, totalPages);
    const start = (page - 1) * pageSize;
    const end = Math.min(total, start + pageSize);
    const items: ProblemStatement[] = [];
    const isAllDomains = domainIndices.length === DOMAIN_BLUEPRINTS.length;

    for (let slot = start; slot < end; slot++) {
      const dSlot = slot % domainIndices.length;
      const withinDomain = Math.floor(slot / domainIndices.length);
      const dIdx = isAllDomains
        ? (dSlot * DOMAIN_COUNT_STRIDE + 3) % DOMAIN_BLUEPRINTS.length
        : domainIndices[dSlot];
      const j = (withinDomain + dSlot * 31) % 100;
      const k = (Math.floor(withinDomain / 100) + dSlot * 13) % 100;
      const pb = (j * PB_STRIDE + 19) % 100;
      const co = (k * CO_STRIDE + j * 73 + 7) % 100;
      const pIdx = Math.floor(pb / 10);
      const bIdx = pb % 10;
      const cIdx = Math.floor(co / 10);
      const oIdx = co % 10;
      items.push(buildProblem(dIdx, pIdx, bIdx, cIdx, oIdx));
    }
    return { items, total, page, pageSize, totalPages };
  }

  // Bitmask search path with coprime axis strides so filtered results also stay diverse
  const startOffset = (requestedPage - 1) * pageSize;
  const endOffset = startOffset + pageSize;
  let total = 0;
  const items: ProblemStatement[] = [];

  for (const dIdx of domainIndices) {
    const bp = DOMAIN_BLUEPRINTS[dIdx];
    const dMask =
      tokens.length > 0
        ? buildTokenMasks([bp.domain], tokens)[0]
        : 0;
    const pMasks = tokens.length > 0 ? buildTokenMasks(bp.personas, tokens) : null;
    const bMasks = tokens.length > 0 ? buildTokenMasks(bp.bottlenecks, tokens) : null;
    const cMasks = tokens.length > 0 ? buildTokenMasks(bp.contexts, tokens) : null;
    const oMasks = tokens.length > 0 ? buildTokenMasks(bp.outcomes, tokens) : null;

    if (tokens.length > 0) {
      let union = dMask;
      for (let i = 0; i < 10; i++) {
        union |= pMasks![i] | bMasks![i] | cMasks![i] | oMasks![i];
      }
      if ((union & targetMask) !== targetMask) continue;
    }

    for (let pi = 0; pi < 10; pi++) {
      const p = (pi * 3 + dIdx) % 10;
      const m1 = dMask | (pMasks ? pMasks[p] : 0);
      for (let bi = 0; bi < 10; bi++) {
        const b = (bi * 7 + pi) % 10;
        const m2 = m1 | (bMasks ? bMasks[b] : 0);
        for (let ci = 0; ci < 10; ci++) {
          const c = (ci * 3 + bi) % 10;
          const m3 = m2 | (cMasks ? cMasks[c] : 0);
          for (let oi = 0; oi < 10; oi++) {
            const o = (oi * 9 + ci) % 10;
            if (tokens.length > 0) {
              const m4 = m3 | oMasks![o];
              if ((m4 & targetMask) !== targetMask) continue;
            }
            if (stageFilter && STAGES[(p + b + c + o) % STAGES.length] !== stageFilter) {
              continue;
            }
            if (total >= startOffset && total < endOffset) {
              items.push(buildProblem(dIdx, p, b, c, o));
            }
            total++;
          }
        }
      }
    }
  }

  const totalPages = total === 0 ? 0 : Math.ceil(total / pageSize);
  return {
    items,
    total,
    page: totalPages === 0 ? 1 : Math.min(requestedPage, totalPages),
    pageSize,
    totalPages,
  };
}
