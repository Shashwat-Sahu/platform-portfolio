export interface MetricItem {
  label: string;
  value: string;
  detail: string;
}

export interface ArchitectureStep {
  node: string;
  role: string;
  status: "healthy" | "degraded" | "mitigated";
}

export interface CaseStudy {
  slug: string;
  category: string;
  title: string;
  year: string;
  role: string;
  timeline: string;
  stack: string[];
  summary: string;
  pipeline: string[];
  metrics: MetricItem[];
  context: string[];
  architecture: {
    summary: string;
    happyPath: ArchitectureStep[];
    failureMode: {
      scenario: string;
      steps: ArchitectureStep[];
    };
  };
  tradeOffs: { title: string; detail: string }[];
  failureModes: { issue: string; mitigation: string }[];
  outcomes: string[];
  demoUrl?: string;
  repoUrl?: string;
}

export interface EngineeringNote {
  slug: string;
  date: string;
  readTime: string;
  tag: "POSTMORTEM" | "RFC" | "GUIDE";
  title: string;
  summary: string;
  sections: { heading: string; body: string[]; code?: string }[];
}

export const PROFILE = {
  name: "Shashwat Sahu",
  handle: "shashwat.dev",
  role: "Platform & Backend Full-Stack Engineer",
  headline:
    "I build scalable product platforms, self-serve internal tools, and reliable distributed systems.",
  subheadline:
    "Software Engineer 2 (3+ years) building core quoting, routing, document, and security platforms in Node.js, TypeScript, C#/.NET Core, Python, and Redis for high-growth fintech and insurance.",
  location: "Bengaluru, India",
  availability: "Open to Platform / Full-Stack Engineering Roles",
  email: "shashwatsahu25@gmail.com",
  github: "https://github.com/Shashwat-Sahu",
  linkedin: "https://linkedin.com/in/contactshashwatsahu",
  education:
    "B.Tech, Information Technology · NIT Kurukshetra (2019–2023) · CGPA: 9.40",
  targetRoles: [
    "Platform Full-Stack Engineer",
    "Software Engineer 2 / Senior Full-Stack",
    "Product & Infrastructure Platforms",
  ],
  systemCard: {
    focus: "Product Platforms & Reliability",
    stack: "TypeScript · Node.js · C# · Python",
    infra: "K8s · Istio · Redis · Kafka",
    commits: "900+ merged PRs · 3 platforms built",
    education: "NIT Kurukshetra (9.40 CGPA)",
  },
  recruiterHighlights: [
    "Built and launched 3 internal platforms from scratch (rate/config admin, routing admin, and a shared quoting engine), removing engineering bottlenecks for 10–15 business updates every month.",
    "Led IPO-readiness reliability for core revenue services: cut tail API latency from 2–4s down to 300ms, reduced production errors by 60%, and scaled services up to 6x under load testing.",
    "Protected sensitive customer PII across 100+ legacy endpoints with role-based access control, secured 30+ automated data jobs with OAuth 2.0, and launched multi-state insurance products end-to-end.",
  ],
  engineerHighlights: [
    "Eliminated live memory/OOM crashes and cut quoting latency by redesigning caching around bounded local LRU caches, single-flight request coalescing, and compiled AST evaluation.",
    "Validated high-risk pricing and routing platforms with 7-day live-traffic shadow runs across 1M+ requests (zero mismatches) and automated Golden Test regression suites.",
    "Decoupled heavy policy document generation into an asynchronous queue + slow-queue worker architecture with single-use hashed delivery links and fault-tolerant retries.",
  ],
  productHighlights: [
    "Launched multiple consumer insurance products and state rollouts end-to-end—covering checkout flows, legal disclosures, eligibility rules, and post-purchase activation.",
    "Partnered with product and compliance teams to streamline customer onboarding, secondary-addressee flows, and A/B experiments across direct-to-consumer and partner funnels.",
    "Built a full-stack real-time WebRTC video conferencing product (group video, screen sharing, recording, and live transcripts) in one month.",
  ],
};

export const CAPABILITIES = [
  {
    domain: "Product & Self-Serve UIs",
    items: [
      "React.js, Next.js & TypeScript",
      "Internal Admin Portals & Workflows",
      "Consumer Checkout & A/B Experiments",
      "Real-Time WebRTC & SignalR",
    ],
  },
  {
    domain: "Backend & Distributed Systems",
    items: [
      "Node.js, NestJS & C# / .NET Core",
      "Python & Apache Airflow Pipelines",
      "Event-Driven Messaging (Kafka)",
      "Async Workers & Shared Libraries",
    ],
  },
  {
    domain: "Security & Data",
    items: [
      "OAuth 2.0 (Ory Hydra) & Okta SSO",
      "JWT & Role-Based PII Access Control",
      "PostgreSQL, MongoDB & Redis",
      "Multi-Layer Caching & Load Testing",
    ],
  },
  {
    domain: "Reliability & AI Tooling",
    items: [
      "Kubernetes, Istio & CI/CD Automation",
      "Datadog SLOs & PagerDuty Alerting",
      "AI-Assisted Code & Config Review",
      "Automated Production Health Summaries",
    ],
  },
];

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: "consumer-funnel-product-launches",
    category: "PRODUCT & FUNNEL UX",
    title: "Consumer Product Launches & End-to-End Funnel Delivery",
    year: "2024–2026",
    role: "Full-Stack Engineer · Ethos Life",
    timeline: "Production",
    stack: ["React.js", "TypeScript", "Node.js", "Optimizely", "Kafka", "WebRTC"],
    summary:
      "Owned end-to-end delivery for major consumer insurance launches—connecting frontend checkout, legal disclosures, eligibility rules, partner experiments, and post-purchase activation.",
    pipeline: [
      "Consumer Funnel UI",
      "Partner Experiments",
      "Eligibility & Quoting",
      "Activation & Lifecycle",
    ],
    metrics: [
      {
        label: "Solo Launch",
        value: "CA Bundle",
        detail: "Riders, docs, ITIN flow & monitoring",
      },
      {
        label: "Funnel Cleanup",
        value: "Zero Debt",
        detail: "Retired legacy bundle flows & stale flags",
      },
      {
        label: "WebRTC App",
        value: "10-User Video",
        detail: "Live chat, recording & transcripts",
      },
    ],
    context: [
      "Launching new insurance products requires tight coordination between customer-facing React screens, partner experiment rules, compliance disclosures, and backend activation.",
      "I partnered directly with product, legal, and operations teams to ship multi-state launches cleanly while keeping conversion paths fast and resilient.",
    ],
    architecture: {
      summary:
        "Customer-facing React checkout flows integrate with feature-flagged partner experiments, real-time quoting/eligibility APIs, and event-driven activation pipelines.",
      happyPath: [
        {
          node: "Consumer Funnel UI",
          role: "Guides applicants through quotes, disclosures, and checkout",
          status: "healthy",
        },
        {
          node: "Experiment & Flag Layer",
          role: "Routes partner vs. direct-to-consumer experiences safely",
          status: "healthy",
        },
        {
          node: "Core Quoting & Routing",
          role: "Applies state/age eligibility and partner coverage limits",
          status: "healthy",
        },
        {
          node: "Activation & Lifecycle",
          role: "Publishes verification events for automated customer onboarding",
          status: "healthy",
        },
      ],
      failureMode: {
        scenario: "Partner session expires or an agent is no longer active",
        steps: [
          {
            node: "Session Guard",
            role: "Detects expired partner/telesales credentials cleanly",
            status: "degraded",
          },
          {
            node: "D2C Fallback Path",
            role: "Redirects client-initiated applications safely to direct flow",
            status: "mitigated",
          },
          {
            node: "Document Regeneration",
            role: "Ensures updated agent-of-record packets stay accurate",
            status: "healthy",
          },
        ],
      },
    },
    tradeOffs: [
      {
        title: "Disciplined flag cleanup after every launch",
        detail:
          "Retired deprecated product-bundling code and stale feature flags across frontend, backend, and E2E tests so future launches stay fast and maintainable.",
      },
    ],
    failureModes: [
      {
        issue: "Edge-case age or state rules causing quote-to-policy mismatches",
        mitigation:
          "Aligned consumer UI pricing logic with carrier nearest-birthday rules and state-specific eligibility gates.",
      },
    ],
    outcomes: [
      "Successfully launched multiple high-visibility consumer products and partner migrations with zero customer-facing downtime.",
      "Also built a standalone full-stack WebRTC video conferencing app (video-calling-with-transcript.vercel.app) supporting group calls, screen sharing, and live transcripts.",
    ],
  },
  {
    slug: "pcs-admin-quote-engine-caching",
    category: "SELF-SERVE PLATFORM & SCALE",
    title: "Self-Serve Pricing Platform & Sub-300ms Quoting Engine",
    year: "2025–2026",
    role: "Creator & Owner · Ethos Life",
    timeline: "Production",
    stack: ["NestJS", "React.js", "TypeScript", "Redis", "PostgreSQL", "Okta"],
    summary:
      "Built a self-serve pricing control plane (backend + React UI) and a shared quoting engine from scratch—eliminating 10–15 monthly engineering deployments while cutting heaviest API tail latency from 2–4s to 300ms.",
    pipeline: [
      "Self-Serve Admin UI",
      "Automated Validation & AI Review",
      "Shared Quote Engine",
      "Multi-Layer Cache + DB",
    ],
    metrics: [
      {
        label: "Tail Latency (p99)",
        value: "2–4s → 300ms",
        detail: "Fast, predictable quote responses",
      },
      {
        label: "Engineering Bottleneck",
        value: "10–15 / mo saved",
        detail: "Business teams publish safely",
      },
      {
        label: "Memory Stability",
        value: "0 OOMs",
        detail: "Bounded caching & streaming writes",
      },
    ],
    context: [
      "Business and actuarial teams previously depended on engineers to deploy code for every rate or product configuration update—slowing down 10–15 business changes every month.",
      "At the same time, the core quoting service faced multi-second latency spikes and memory pressure under heavy traffic ahead of IPO readiness.",
    ],
    architecture: {
      summary:
        "Analysts manage and compare rate updates in a role-gated React portal, validate them against automated regression suites and AI PR checks, and publish version-locked configs to a high-speed quoting engine.",
      happyPath: [
        {
          node: "Self-Serve Admin Portal",
          role: "Okta-authenticated editing, visual diffs, and cross-environment promotion",
          status: "healthy",
        },
        {
          node: "Golden Tests & AI Review",
          role: "Catches breaking rate or schema changes before anything reaches production",
          status: "healthy",
        },
        {
          node: "Shared Quoting Engine",
          role: "Evaluates complex pricing formulas in memory with bounded LRU caching",
          status: "healthy",
        },
        {
          node: "Version-Locked Storage",
          role: "Locks active pricing versions so every historical quote stays reproducible",
          status: "healthy",
        },
      ],
      failureMode: {
        scenario: "Traffic spike or cold container startup under heavy quoting load",
        steps: [
          {
            node: "Startup Pre-Warm",
            role: "Pre-loads active rate tables before serving live traffic",
            status: "mitigated",
          },
          {
            node: "Single-Flight Cache",
            role: "Prevents duplicate cache-miss storms from hitting the database",
            status: "healthy",
          },
          {
            node: "Streaming Ingestion",
            role: "Streams large rate sheets directly to storage without memory spikes",
            status: "healthy",
          },
        ],
      },
    },
    tradeOffs: [
      {
        title: "Bounded local caching over repeated network cache calls",
        detail:
          "Keeping hot rate tables in a size-capped in-memory LRU cache cut per-quote latency, reduced Redis dependency, and eliminated container memory leaks.",
      },
    ],
    failureModes: [
      {
        issue: "Human error in self-serve pricing updates",
        mitigation:
          "Built automated regression test suites directly into the UI plus an AI-powered CI reviewer to flag breaking changes before publish.",
      },
    ],
    outcomes: [
      "Empowered non-engineering teams to safely publish 10–15 pricing updates per month with full audit history.",
      "Stabilized core quoting latency at 300ms p99 and scaled capacity smoothly during IPO-readiness load testing.",
    ],
    demoUrl: "#simulator",
  },
  {
    slug: "prs-admin-routing-eligibility",
    category: "ROUTING & RELIABILITY",
    title: "Self-Serve Product Routing & Resilient Eligibility Platform",
    year: "2025–2026",
    role: "Owner & Creator · Ethos Life",
    timeline: "Production",
    stack: ["NestJS", "TypeScript", "PostgreSQL", "Istio", "Redis"],
    summary:
      "Stood up a self-serve routing platform and evolved the core eligibility engine—validated across 1M+ live shadow requests with zero mismatches and hardened with fallback routing.",
    pipeline: [
      "Routing Admin Portal",
      "Eligibility Engine",
      "7-Day Shadow Run",
      "Carrier APIs + Fallback",
    ],
    metrics: [
      {
        label: "Shadow Validation",
        value: "1M+ reqs",
        detail: "7-day live run, zero mismatches",
      },
      {
        label: "Critical Migration",
        value: "1 day",
        detail: "1,500+ daily eligibility calls moved",
      },
      {
        label: "Business Flexibility",
        value: "No-Deploy Rules",
        detail: "Dynamic custom rule columns in UI",
      },
    ],
    context: [
      "Deciding which insurance carrier and product each applicant qualifies for was tightly coupled to the monolith, making partner launches and rule updates slow and risky.",
    ],
    architecture: {
      summary:
        "Business teams configure eligibility rules in a self-serve portal, validate parity via live-traffic shadow runs, and serve instant routing decisions with clear explainability.",
      happyPath: [
        {
          node: "Routing Admin Portal",
          role: "Manages partner, state, and coverage rules with instant diffing",
          status: "healthy",
        },
        {
          node: "Eligibility Engine",
          role: "Evaluates product rules and returns clear ineligibility explanations",
          status: "healthy",
        },
        {
          node: "Shadow Runner",
          role: "Compares new rules against live traffic without impacting customers",
          status: "healthy",
        },
        {
          node: "Internal Service Mesh",
          role: "Routes high-volume eligibility traffic with zero monolith callbacks",
          status: "healthy",
        },
      ],
      failureMode: {
        scenario: "External carrier eligibility API experiences an outage",
        steps: [
          {
            node: "External Carrier API",
            role: "Times out or returns 503 errors",
            status: "degraded",
          },
          {
            node: "Fallback Routing",
            role: "Automatically routes applicant to backup eligible carrier",
            status: "mitigated",
          },
          {
            node: "Audit & Explainability",
            role: "Logs carrier response and decision reasoning for support teams",
            status: "healthy",
          },
        ],
      },
    },
    tradeOffs: [
      {
        title: "Shadow-mode validation before primary cutover",
        detail:
          "Running 1M+ live requests in shadow mode proved exact parity before switching production traffic, eliminating launch risk.",
      },
    ],
    failureModes: [
      {
        issue: "New business dimensions (e.g. citizenship or partner tiers) blocking launches",
        mitigation:
          "Added flexible dynamic columns to the routing platform so new criteria can be added directly from the UI.",
      },
    ],
    outcomes: [
      "Migrated core eligibility traffic out of the monolith in a single day with zero customer disruption.",
      "Reduced support and engineering escalations by providing clear eligibility explanations.",
    ],
    demoUrl: "#simulator",
  },
  {
    slug: "document-service-migration-kafka",
    category: "DISTRIBUTED SYSTEMS",
    title: "Async Document Platform & Secure Delivery Links",
    year: "2026",
    role: "Core Migration Engineer · Ethos Life",
    timeline: "Production",
    stack: ["TypeScript", "Kafka", "PostgreSQL", "ACORD", "Observability"],
    summary:
      "Migrated customer policy and adverse-action document generation into a dedicated microservice with isolated slow-queue workers, single-use hashed delivery links, and fault-tolerant retries.",
    pipeline: [
      "Main App Client",
      "Isolated Worker Queues",
      "Kafka Event Bus",
      "Single-Use Delivery Links",
    ],
    metrics: [
      {
        label: "Delivery Security",
        value: "Single-Use",
        detail: "Atomic-claim hashed document links",
      },
      {
        label: "Reliability",
        value: "Zero Lost Jobs",
        detail: "Transient 5xx retries & slow-queue isolation",
      },
      {
        label: "Team Velocity",
        value: "Playbook Skills",
        detail: "Standardized migration & PDF-diff checks",
      },
    ],
    context: [
      "Generating multi-page insurance packets and regulatory notices inside the main application caused queue congestion and slowed deployments.",
    ],
    architecture: {
      summary:
        "A dedicated document service isolates heavy PDF generation onto slow-queue workers, triggers customer notifications over Kafka, and serves documents through expiring, single-use links.",
      happyPath: [
        {
          node: "Resilient API Client",
          role: "Automatically retries transient network/5xx errors on handoff",
          status: "healthy",
        },
        {
          node: "Slow-Queue Worker",
          role: "Processes heavy policy packets without blocking fast user flows",
          status: "healthy",
        },
        {
          node: "Kafka Event Bus",
          role: "Triggers branded customer emails with masked reference numbers",
          status: "healthy",
        },
        {
          node: "Atomic Link Resolver",
          role: "Issues hashed, single-use URLs for secure customer document access",
          status: "healthy",
        },
      ],
      failureMode: {
        scenario: "Downstream PDF/e-sign call fails mid-generation",
        steps: [
          {
            node: "Transient Fault",
            role: "Worker catches 502/503/504 from downstream document provider",
            status: "degraded",
          },
          {
            node: "Sequential Retry & Expiry",
            role: "Retries safely and expires stale reconciliation after 30 days",
            status: "mitigated",
          },
          {
            node: "Audit Trail",
            role: "Preserves clean status for customer support visibility",
            status: "healthy",
          },
        ],
      },
    },
    tradeOffs: [
      {
        title: "Strict parity verification before fixing legacy edge cases",
        detail:
          "Matched existing monolith behavior during migration and surfaced discrepancies explicitly in reviews—ensuring zero surprises for compliance and carrier feeds.",
      },
    ],
    failureModes: [
      {
        issue: "Heavy document batches starving time-sensitive customer actions",
        mitigation:
          "Separated bulk/slow document workloads onto dedicated slow-queue workers.",
      },
    ],
    outcomes: [
      "Delivered TruStage adverse action letters and core policy document generation cleanly from the dedicated service.",
      "Created reusable team playbooks and automated PDF-diff checks to accelerate future carrier migrations.",
    ],
  },
  {
    slug: "security-observability-ai-ops",
    category: "SECURITY, OBS & AUTOMATION",
    title: "Enterprise Auth, PII Protection & Automated Reliability Ops",
    year: "2025–2026",
    role: "Platform & Reliability Lead · Ethos Life",
    timeline: "Production",
    stack: ["Ory Hydra", "JWT", "Datadog", "PagerDuty", "Kafka", "AI Tooling"],
    summary:
      "Protected sensitive customer PII across 100+ legacy endpoints, secured 30+ automated data jobs with OAuth 2.0, audited 5,719 Datadog monitors, and shipped daily automated service health reporting.",
    pipeline: [
      "OAuth 2.0 & Service Mesh",
      "Role-Based PII Guard",
      "5,719-Monitor Audit",
      "Automated Health Reports",
    ],
    metrics: [
      {
        label: "Security Hardening",
        value: "100+ / 30+",
        detail: "PII endpoints & batch jobs secured",
      },
      {
        label: "Error Reduction",
        value: "-60%",
        detail: "Categorized faults & critical alerting",
      },
      {
        label: "Observability Audit",
        value: "5,719",
        detail: "Datadog monitors mapped to on-call",
      },
    ],
    context: [
      "As the organization scaled toward IPO readiness, we needed strict least-privilege access for customer PII, authenticated service-to-service batch jobs, and reliable on-call visibility without alert fatigue.",
    ],
    architecture: {
      summary:
        "Combines OAuth 2.0 service authentication and encrypted PII access controls with standardized Datadog SLO dashboards and automated daily Slack health summaries.",
      happyPath: [
        {
          node: "OAuth 2.0 & Internal Mesh",
          role: "Authenticates 30+ scheduled data jobs and internal service calls",
          status: "healthy",
        },
        {
          node: "Role-Based PII Service",
          role: "Enforces strict actor permissions and masks sensitive data by default",
          status: "healthy",
        },
        {
          node: "Datadog & PagerDuty",
          role: "Monitors p95/p99 latency and critical quote paths across services",
          status: "healthy",
        },
        {
          node: "Daily Health Summary",
          role: "Delivers plain-English reliability status to engineering Slack every morning",
          status: "healthy",
        },
      ],
      failureMode: {
        scenario: "Unauthorized caller requests decrypted customer PII",
        steps: [
          {
            node: "Internal Gateway",
            role: "Validates OAuth 2.0 / JWT scope and actor role",
            status: "degraded",
          },
          {
            node: "Access Denied (403)",
            role: "Blocks decryption and records immutable audit trail",
            status: "mitigated",
          },
          {
            node: "Data Minimisation",
            role: "Non-privileged flows only ever see masked last-4 identifiers",
            status: "healthy",
          },
        ],
      },
    },
    tradeOffs: [
      {
        title: "Auditing real monitor-to-PagerDuty coverage instead of assuming green",
        detail:
          "Audited all 5,719 Datadog monitors to verify which services actually page on-call, eliminating silent blind spots.",
      },
    ],
    failureModes: [
      {
        issue: "Slow on-call incident resolution across unfamiliar services",
        mitigation:
          "Created clear per-service runbooks mapping each alert directly to its root-cause area and shipped automated daily health summaries.",
      },
    ],
    outcomes: [
      "Cut production errors by 60% and eliminated client-facing 500s on critical quote paths.",
      "Documented M2M OAuth onboarding gotchas and engineering conventions as reusable team skills.",
    ],
    demoUrl: "#simulator",
  },
  {
    slug: "wells-fargo-market-data-admin-portal",
    category: "FINTECH & ENTERPRISE",
    title: "Real-Time Market Data Streaming & 100K+ Parameter Portal",
    year: "2023–2024",
    role: "Software Developer · Wells Fargo",
    timeline: "14 months",
    stack: ["C#", ".NET Core", "SignalR", "SQL", "React.js"],
    summary:
      "Built a real-time market data streaming service with .NET Core and SignalR, delivered an authorization-based admin portal for 100,000+ parameters (50% faster for 100+ users), and raised test coverage from 40% to 60%.",
    pipeline: [
      "Market Data Grid",
      ".NET Core + SignalR",
      "Auth Admin Portal",
      "Automated Benchmarks",
    ],
    metrics: [
      {
        label: "Admin Portal",
        value: "100,000+ params",
        detail: "50% faster updates · 100+ users",
      },
      {
        label: "Code Coverage",
        value: "40% → 60%",
        detail: "Across 125,000+ line codebase",
      },
      {
        label: "Report Automation",
        value: "200+ indicators",
        detail: "Metadata-driven comparison",
      },
    ],
    context: [
      "Internal financial teams needed low-latency market data updates and a faster, permissioned workflow to manage over 100,000 configuration parameters safely.",
    ],
    architecture: {
      summary:
        "A .NET Core and SignalR streaming service paired with a role-authorized admin portal and automated metadata-driven report validation.",
      happyPath: [
        {
          node: "Market Data Grid",
          role: "Streams live pricing and indicator feeds",
          status: "healthy",
        },
        {
          node: ".NET Core + SignalR",
          role: "Pushes real-time updates to internal financial applications",
          status: "healthy",
        },
        {
          node: "Auth Admin Portal",
          role: "Enables 50% faster authorized updates across 100K+ parameters",
          status: "healthy",
        },
        {
          node: "Benchmark Suite",
          role: "Automates report comparison across 200+ financial indicators",
          status: "healthy",
        },
      ],
      failureMode: {
        scenario: "Unauthorized parameter edit or regression in large legacy codebase",
        steps: [
          {
            node: "Authorization Layer",
            role: "Blocks unverified parameter changes before persistence",
            status: "mitigated",
          },
          {
            node: "Automated Test Gate",
            role: "60% C# test coverage catches regressions prior to release",
            status: "healthy",
          },
        ],
      },
    },
    tradeOffs: [
      {
        title: "Metadata-driven comparison over manual per-indicator scripts",
        detail:
          "Scaled automated report verification across 200+ indicators without duplicating comparison logic.",
      },
    ],
    failureModes: [
      {
        issue: "Deployment risk in a 125,000+ line codebase",
        mitigation:
          "Raised automated C# test coverage from 40% to the team's 60% target.",
      },
    ],
    outcomes: [
      "Made parameter management 50% faster for 100+ internal users across 100,000+ parameters.",
    ],
  },
];

export const ENGINEERING_NOTES: EngineeringNote[] = [
  {
    slug: "stopping-heap-growth-lru-single-flight-ast",
    date: "2026-10",
    readTime: "5 min",
    tag: "POSTMORTEM",
    title: "Cutting Quote Latency to 300ms & Stopping Memory Leaks Under Load",
    summary:
      "How bounded local caching, single-flight coalescing, and pre-compiled pricing evaluation eliminated OOM crashes and stabilized p99 latency ahead of IPO readiness.",
    sections: [
      {
        heading: "Business Impact",
        body: [
          "Slow quotes directly hurt conversion, and memory-induced container restarts threatened reliability during peak traffic. Stabilizing p99 latency at 300ms made quoting fast and predictable.",
        ],
      },
      {
        heading: "Engineering Approach",
        body: [
          "We replaced repeated network cache calls with a bounded in-memory LRU cache, coalesced concurrent misses with single-flight, streamed large rate sheets to storage, and pre-compiled complex formulas.",
        ],
      },
    ],
  },
  {
    slug: "shadow-runs-golden-tests-self-serve-platforms",
    date: "2026-08",
    readTime: "4 min",
    tag: "GUIDE",
    title: "Removing Engineering Bottlenecks Safely with 1M+ Request Shadow Runs",
    summary:
      "How self-serve admin portals, automated regression tests, and 7-day live shadow validation eliminated 10–15 monthly engineering deploys without sacrificing accuracy.",
    sections: [
      {
        heading: "Why Shadow Mode Matters",
        body: [
          "When pricing or eligibility rules change, bugs cost real revenue. Mirroring 1M+ live requests for 7 days proved zero mismatches before switching production traffic.",
        ],
      },
    ],
  },
  {
    slug: "dual-run-document-service-atomic-links-kafka",
    date: "2026-11",
    readTime: "4 min",
    tag: "RFC",
    title: "Isolating Heavy Document Generation & Securing Customer Delivery Links",
    summary:
      "Moving regulatory notices and policy packets out of the main app into dedicated workers with transient retries and single-use hashed URLs.",
    sections: [
      {
        heading: "Reliability & Security",
        body: [
          "Dedicated slow-queue workers keep heavy PDF jobs from blocking checkout flows, while single-use hashed links ensure only the intended customer can view sensitive documents.",
        ],
      },
    ],
  },
  {
    slug: "auditing-5719-datadog-monitors-daily-health",
    date: "2026-12",
    readTime: "4 min",
    tag: "RFC",
    title: "Auditing 5,719 Monitors & Automating Daily Service Health Reports",
    summary:
      "Turning raw Datadog and PagerDuty telemetry into clear, actionable morning health summaries for engineering and leadership.",
    sections: [
      {
        heading: "Eliminating Blind Spots",
        body: [
          "By auditing all 5,719 monitors to map true on-call coverage, we built automated daily Slack summaries that highlight real customer impact rather than noisy raw metrics.",
        ],
      },
    ],
  },
];
