"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Cpu,
  Database,
  GitBranch,
  Globe,
  Hand,
  Layers,
  LocateFixed,
  Maximize2,
  Minimize2,
  Minus,
  Network,
  Play,
  Plus,
  Power,
  RotateCcw,
  RotateCw,
  Server,
  ShieldCheck,
  X,
  Zap,
} from "lucide-react";

type ScenarioId = "cache" | "routing" | "auth" | "docs" | "pcs" | "aiops";
type ObjectKind = "LB" | "API" | "LRU" | "REDIS" | "DB" | "AUTH" | "EXT";
type NodeState = "idle" | "active" | "hit" | "bypassed" | "error" | "fallback";
type EdgeState = "idle" | "active" | "hit" | "error" | "fallback";

interface SystemObject {
  id: string;
  name: string;
  kind: ObjectKind;
  subtitle: string;
  pattern: string;
  contract: string;
  guardrail: string;
  /** Position on 1000x360 SVG / percentage grid */
  x: number;
  y: number;
}

interface SystemEdge {
  id: string;
  from: string;
  to: string;
  label: string;
  dashed?: boolean;
}

interface HopStep {
  nodeId: string;
  edgeId?: string;
  state: NodeState;
  edgeState?: EdgeState;
  hopMs: number;
  logLevel: "INFO" | "OK" | "WARN" | "ERR";
  logMsg: string;
}

interface ScenarioAction {
  id: string;
  label: string;
  variant: "primary" | "secondary" | "danger";
  steps: HopStep[];
}

interface Scenario {
  id: ScenarioId;
  tabLabel: string;
  title: string;
  objects: SystemObject[];
  edges: SystemEdge[];
  actions: ScenarioAction[];
}

const SCENARIOS: Scenario[] = [
  {
    id: "cache",
    tabLabel: "1. LRU + Redis Cache",
    title: "Product Config: Istio LB + LRU + Redis + Postgres",
    objects: [
      {
        id: "lb",
        name: "Istio Ingress LB",
        kind: "LB",
        subtitle: "L7 Load Balancer",
        pattern: "Round-robin + Envoy retries",
        contract: "POST /v1/quotes/calculate -> route(pod)",
        guardrail: "Circuit-breaks unhealthy pods at 5% 5xx",
        x: 15,
        y: 26,
      },
      {
        id: "api",
        name: "Product Config API",
        kind: "API",
        subtitle: "Node.js Service",
        pattern: "Rate-Sheet SDK Evaluator",
        contract: "calculateQuote(sku, age, term): QuoteResult",
        guardrail: "Graceful fallback if Redis is unreachable",
        x: 47,
        y: 26,
      },
      {
        id: "lru",
        name: "In-Memory LRU",
        kind: "LRU",
        subtitle: "Instance Cache (O(1))",
        pattern: "HashMap + Doubly Linked List",
        contract: "lru.get(rateSheetKey): RateSheet | null",
        guardrail: "Max 10k entries · 5m TTL · cuts 20ms vs Redis",
        x: 82,
        y: 26,
      },
      {
        id: "redis",
        name: "Redis Cluster",
        kind: "REDIS",
        subtitle: "Shared Cache",
        pattern: "Read-through + Keyspace TTL",
        contract: "GET rate:sheet:{product}:{version}",
        guardrail: "50ms command timeout · non-blocking fallback",
        x: 47,
        y: 76,
      },
      {
        id: "db",
        name: "Postgres DB",
        kind: "DB",
        subtitle: "Rate-Sheet Store",
        pattern: "Indexed B-Tree + Read Pool",
        contract: "SELECT * FROM rate_sheets WHERE sku = $1",
        guardrail: "Bounded pool size prevents connection exhaustion",
        x: 82,
        y: 76,
      },
    ],
    edges: [
      { id: "lb-api", from: "lb", to: "api", label: "POST /quotes" },
      { id: "api-lru", from: "api", to: "lru", label: "1. check LRU" },
      { id: "api-redis", from: "api", to: "redis", label: "2. miss -> Redis" },
      { id: "redis-db", from: "redis", to: "db", label: "3. miss -> PG" },
    ],
    actions: [
      {
        id: "lru_hit",
        label: "Cache Hit (LRU)",
        variant: "primary",
        steps: [
          { nodeId: "lb", state: "active", hopMs: 2, logLevel: "INFO", logMsg: "LB routed POST /v1/quotes/calculate -> pod-04" },
          { nodeId: "api", edgeId: "lb-api", state: "active", edgeState: "active", hopMs: 1, logLevel: "INFO", logMsg: "Product Config API checking local LRU for sku=IUL_CA" },
          { nodeId: "lru", edgeId: "api-lru", state: "hit", edgeState: "hit", hopMs: 1, logLevel: "OK", logMsg: "LRU HIT (key=rate:IUL_CA:v4) -> +1ms (-20ms saved)" },
          { nodeId: "redis", state: "bypassed", hopMs: 0, logLevel: "INFO", logMsg: "Redis bypassed (0 network hops)" },
          { nodeId: "db", state: "bypassed", hopMs: 0, logLevel: "OK", logMsg: "Quote returned in 4ms total" },
        ],
      },
      {
        id: "redis_hit",
        label: "LRU Miss → Redis",
        variant: "secondary",
        steps: [
          { nodeId: "lb", state: "active", hopMs: 2, logLevel: "INFO", logMsg: "LB routed POST /v1/quotes/calculate -> pod-07" },
          { nodeId: "api", edgeId: "lb-api", state: "active", edgeState: "active", hopMs: 1, logLevel: "INFO", logMsg: "Cold pod: local LRU miss for sku=TERM_20" },
          { nodeId: "lru", edgeId: "api-lru", state: "bypassed", edgeState: "fallback", hopMs: 1, logLevel: "WARN", logMsg: "LRU MISS -> falling through to Redis Cluster" },
          { nodeId: "redis", edgeId: "api-redis", state: "hit", edgeState: "hit", hopMs: 18, logLevel: "OK", logMsg: "Redis HIT (+18ms) -> hydrated local LRU cache" },
          { nodeId: "db", state: "bypassed", hopMs: 0, logLevel: "OK", logMsg: "Quote returned in 22ms total" },
        ],
      },
      {
        id: "db_miss",
        label: "Cold Miss → DB",
        variant: "secondary",
        steps: [
          { nodeId: "lb", state: "active", hopMs: 2, logLevel: "INFO", logMsg: "LB routed POST /v1/quotes/calculate -> pod-02" },
          { nodeId: "api", edgeId: "lb-api", state: "active", edgeState: "active", hopMs: 1, logLevel: "INFO", logMsg: "New rate-sheet v5 published; caches empty" },
          { nodeId: "lru", edgeId: "api-lru", state: "bypassed", edgeState: "fallback", hopMs: 1, logLevel: "WARN", logMsg: "LRU MISS -> checking Redis" },
          { nodeId: "redis", edgeId: "api-redis", state: "bypassed", edgeState: "fallback", hopMs: 12, logLevel: "WARN", logMsg: "Redis MISS -> querying Postgres DB" },
          { nodeId: "db", edgeId: "redis-db", state: "hit", edgeState: "hit", hopMs: 42, logLevel: "OK", logMsg: "Postgres HIT (+42ms) -> backfilled Redis & LRU" },
        ],
      },
    ],
  },
  {
    id: "routing",
    tabLabel: "2. Shadow & Fallback",
    title: "Product Routing: Istio + Shadow Runner + Carrier API",
    objects: [
      {
        id: "lb",
        name: "Istio Gateway",
        kind: "LB",
        subtitle: "Traffic Split & TLS",
        pattern: "VirtualService Canary Weights",
        contract: "POST /v1/eligibility/route -> istio-proxy",
        guardrail: "Automatic timeout + retry on 503/reset",
        x: 15,
        y: 50,
      },
      {
        id: "api",
        name: "Routing Engine",
        kind: "API",
        subtitle: "Self-Serve Rules",
        pattern: "Deterministic Rule Evaluator",
        contract: "evaluateEligibility(applicant, cap=5M): RoutePlan",
        guardrail: "Enforces 5M term-coverage cap + explainability",
        x: 47,
        y: 26,
      },
      {
        id: "shadow",
        name: "Shadow Runner",
        kind: "REDIS",
        subtitle: "Async Parity Diff",
        pattern: "Fire-and-Forget Mirroring",
        contract: "diffShadow(legacyRes, engineRes): MismatchCount",
        guardrail: "Zero impact on critical path latency (1M+ reqs)",
        x: 47,
        y: 76,
      },
      {
        id: "carrier",
        name: "Carrier Ext API",
        kind: "EXT",
        subtitle: "3rd-Party API",
        pattern: "External HTTP Client",
        contract: "POST https://carrier.api/eligibility (timeout=2s)",
        guardrail: "Triggers fallback routing on 5xx or timeout",
        x: 82,
        y: 26,
      },
      {
        id: "db",
        name: "Postgres Audit DB",
        kind: "DB",
        subtitle: "Response Store",
        pattern: "Append-Only Response Log",
        contract: "INSERT INTO carrier_responses (trace_id, plan)",
        guardrail: "Persists carrier responses for case-creation API",
        x: 82,
        y: 76,
      },
    ],
    edges: [
      { id: "lb-api", from: "lb", to: "api", label: "POST /route" },
      { id: "api-shadow", from: "api", to: "shadow", label: "async diff", dashed: true },
      { id: "api-carrier", from: "api", to: "carrier", label: "eligibility" },
      { id: "carrier-db", from: "carrier", to: "db", label: "persist" },
      { id: "api-db", from: "api", to: "db", label: "fallback log", dashed: true },
    ],
    actions: [
      {
        id: "shadow_ok",
        label: "Shadow Parity (0 Diff)",
        variant: "primary",
        steps: [
          { nodeId: "lb", state: "active", hopMs: 3, logLevel: "INFO", logMsg: "Istio Ingress received /v1/eligibility/route" },
          { nodeId: "api", edgeId: "lb-api", state: "active", edgeState: "active", hopMs: 14, logLevel: "INFO", logMsg: "Evaluated self-serve rules (5M cap + explainability)" },
          { nodeId: "shadow", edgeId: "api-shadow", state: "hit", edgeState: "hit", hopMs: 0, logLevel: "OK", logMsg: "Shadow diff async: 0 mismatches (1M+ req parity)" },
          { nodeId: "carrier", edgeId: "api-carrier", state: "hit", edgeState: "hit", hopMs: 185, logLevel: "OK", logMsg: "Carrier API 200 OK (+185ms)" },
          { nodeId: "db", edgeId: "carrier-db", state: "hit", edgeState: "hit", hopMs: 11, logLevel: "OK", logMsg: "Persisted carrier response & trace in Postgres" },
        ],
      },
      {
        id: "carrier_503",
        label: "Inject Carrier 503",
        variant: "danger",
        steps: [
          { nodeId: "lb", state: "active", hopMs: 3, logLevel: "INFO", logMsg: "Istio Ingress received /v1/eligibility/route" },
          { nodeId: "api", edgeId: "lb-api", state: "active", edgeState: "active", hopMs: 14, logLevel: "INFO", logMsg: "Routing Engine dispatching to primary Carrier API" },
          { nodeId: "carrier", edgeId: "api-carrier", state: "error", edgeState: "error", hopMs: 420, logLevel: "ERR", logMsg: "Carrier API returned 503 Service Unavailable" },
          { nodeId: "api", state: "fallback", hopMs: 8, logLevel: "WARN", logMsg: "Fallback routing activated -> deterministic backup carrier" },
          { nodeId: "db", edgeId: "api-db", state: "hit", edgeState: "fallback", hopMs: 12, logLevel: "OK", logMsg: "Persisted fallback trace -> 0 client-facing 500s" },
        ],
      },
    ],
  },
  {
    id: "auth",
    tabLabel: "3. JWT + Ory Hydra PII Gate",
    title: "Security Plane: Airflow DAG + Ory Hydra + Profile Service",
    objects: [
      {
        id: "caller",
        name: "Airflow / Client",
        kind: "API",
        subtitle: "30+ Batch DAGs",
        pattern: "Node.js & Python Auth SDKs",
        contract: "sdk.getAuthToken(scope='pii:read')",
        guardrail: "Replaces 100+ legacy ungated PII call sites",
        x: 15,
        y: 26,
      },
      {
        id: "hydra",
        name: "Ory Hydra OAuth",
        kind: "AUTH",
        subtitle: "OAuth 2.0",
        pattern: "Client Credentials + JWT",
        contract: "POST /oauth2/token -> signed_jwt",
        guardrail: "Short-lived tokens with strict audience claims",
        x: 15,
        y: 76,
      },
      {
        id: "gateway",
        name: "Internal Gateway",
        kind: "LB",
        subtitle: "Auth Enforcement",
        pattern: "JWKS Signature Verification",
        contract: "verifyBearer(jwt, requiredRole)",
        guardrail: "Drops unauthorized requests before service mesh",
        x: 47,
        y: 50,
      },
      {
        id: "profile",
        name: "Profile Service",
        kind: "API",
        subtitle: "RBAC Gatekeeper",
        pattern: "Role-Based Actor Policy",
        contract: "getDecryptedPII(userId, actorRole): PIIPayload",
        guardrail: "Only decrypts SSN/ITIN/DL for approved actor roles",
        x: 82,
        y: 26,
      },
      {
        id: "db",
        name: "PII DB + Kafka",
        kind: "DB",
        subtitle: "Encrypted + IDV",
        pattern: "Envelope Encryption + Outbox",
        contract: "decrypt(cipher) & publish('idv.events', event)",
        guardrail: "Immutable audit trail for every PII read",
        x: 82,
        y: 76,
      },
    ],
    edges: [
      { id: "caller-hydra", from: "caller", to: "hydra", label: "oauth token", dashed: true },
      { id: "caller-gateway", from: "caller", to: "gateway", label: "Bearer JWT" },
      { id: "gateway-profile", from: "gateway", to: "profile", label: "RBAC pass" },
      { id: "profile-db", from: "profile", to: "db", label: "decrypt + Kafka" },
    ],
    actions: [
      {
        id: "auth_ok",
        label: "Authorized Actor (200)",
        variant: "primary",
        steps: [
          { nodeId: "caller", state: "active", hopMs: 2, logLevel: "INFO", logMsg: "Airflow DAG requesting OAuth 2.0 token via Python SDK" },
          { nodeId: "hydra", edgeId: "caller-hydra", state: "hit", edgeState: "hit", hopMs: 15, logLevel: "OK", logMsg: "Ory Hydra issued scoped JWT (actor=underwriting)" },
          { nodeId: "gateway", edgeId: "caller-gateway", state: "hit", edgeState: "hit", hopMs: 3, logLevel: "OK", logMsg: "Internal Gateway verified JWKS signature" },
          { nodeId: "profile", edgeId: "gateway-profile", state: "hit", edgeState: "hit", hopMs: 6, logLevel: "OK", logMsg: "Profile Service RBAC passed -> SSN/ITIN access granted" },
          { nodeId: "db", edgeId: "profile-db", state: "hit", edgeState: "hit", hopMs: 14, logLevel: "OK", logMsg: "Decrypted PII returned + IDV event published to Kafka" },
        ],
      },
      {
        id: "auth_deny",
        label: "Missing Scope (403)",
        variant: "danger",
        steps: [
          { nodeId: "caller", state: "active", hopMs: 2, logLevel: "INFO", logMsg: "Caller invoking /v1/profile/pii without valid role scope" },
          { nodeId: "hydra", edgeId: "caller-hydra", state: "bypassed", edgeState: "fallback", hopMs: 0, logLevel: "WARN", logMsg: "Legacy token missing 'pii:read' claim" },
          { nodeId: "gateway", edgeId: "caller-gateway", state: "error", edgeState: "error", hopMs: 2, logLevel: "ERR", logMsg: "Internal Gateway rejected request -> HTTP 403 Forbidden" },
          { nodeId: "profile", state: "bypassed", hopMs: 0, logLevel: "INFO", logMsg: "Profile Service protected (0 PII rows touched)" },
          { nodeId: "db", state: "bypassed", hopMs: 0, logLevel: "OK", logMsg: "Blocked unauthorized access & logged audit alert" },
        ],
      },
    ],
  },
  {
    id: "docs",
    tabLabel: "4. Doc-Service + Kafka",
    title: "Document Spine: Dual-Run, Slow Worker, Kafka Baggage & Atomic Links",
    objects: [
      {
        id: "client",
        name: "DocumentClient",
        kind: "API",
        subtitle: "Main App + Retry",
        pattern: "502/503/504 Retry Wrapper",
        contract: "queueCreatePDF(policyId, { dualRun: true })",
        guardrail: "Retries transient 5xx & chains follow-up jobs sequentially",
        x: 15,
        y: 26,
      },
      {
        id: "queue",
        name: "Slow-Queue Worker",
        kind: "REDIS",
        subtitle: "Async Packet Worker",
        pattern: "Queue + Slow-Queue Isolation",
        contract: "processAdverseLetter(jobId, mockBaggage)",
        guardrail: "Isolates heavy TruStage/Aflac PDFs from fast paths",
        x: 47,
        y: 26,
      },
      {
        id: "kafka",
        name: "Kafka (Avro)",
        kind: "LB",
        subtitle: "Event + Baggage Bus",
        pattern: "Mock-Baggage Propagation",
        contract: "emit('doc.email.trigger', { brand, state, maskedRE })",
        guardrail: "Propagates mock-baggage header across async test boundary",
        x: 47,
        y: 76,
      },
      {
        id: "links",
        name: "Link Tracker DB",
        kind: "DB",
        subtitle: "Atomic Claim Store",
        pattern: "Hashed Single-Use Token",
        contract: "UPDATE doc_links SET claimed=true WHERE hash=$1",
        guardrail: "Single-use by default; masks RE reference to last 4",
        x: 82,
        y: 50,
      },
    ],
    edges: [
      { id: "client-queue", from: "client", to: "queue", label: "enqueue PDF" },
      { id: "queue-kafka", from: "queue", to: "kafka", label: "baggage + event" },
      { id: "queue-links", from: "queue", to: "links", label: "atomic link" },
      { id: "kafka-links", from: "kafka", to: "links", label: "resolve URL", dashed: true },
    ],
    actions: [
      {
        id: "adverse_link",
        label: "TruStage Adverse Link",
        variant: "primary",
        steps: [
          { nodeId: "client", state: "active", hopMs: 4, logLevel: "INFO", logMsg: "DocumentServiceClient triggered TruStage adverse action letter" },
          { nodeId: "queue", edgeId: "client-queue", state: "active", edgeState: "active", hopMs: 32, logLevel: "INFO", logMsg: "Slow-queue worker rendered PDF & masked RE to last 4" },
          { nodeId: "links", edgeId: "queue-links", state: "hit", edgeState: "hit", hopMs: 9, logLevel: "OK", logMsg: "Hashed delivery link created (single-use atomic claim)" },
          { nodeId: "kafka", edgeId: "queue-kafka", state: "hit", edgeState: "hit", hopMs: 6, logLevel: "OK", logMsg: "Emitted generic email trigger with brand + issueState" },
        ],
      },
      {
        id: "retry_502",
        label: "502 Retry + Baggage",
        variant: "danger",
        steps: [
          { nodeId: "client", state: "error", hopMs: 120, logLevel: "ERR", logMsg: "DocumentServiceClient hit transient 502 Bad Gateway" },
          { nodeId: "client", state: "fallback", hopMs: 45, logLevel: "WARN", logMsg: "Retry wrapper succeeded on attempt #2 -> chained job" },
          { nodeId: "queue", edgeId: "client-queue", state: "hit", edgeState: "fallback", hopMs: 28, logLevel: "OK", logMsg: "Worker received job with Kafka mock-baggage header" },
          { nodeId: "kafka", edgeId: "queue-kafka", state: "hit", edgeState: "hit", hopMs: 5, logLevel: "OK", logMsg: "Async E2E test boundary preserved via mock-baggage" },
        ],
      },
    ],
  },
  {
    id: "pcs",
    tabLabel: "5. PCS Admin + Golden",
    title: "Self-Serve Authoring: Okta + Golden Tests + AI Reviewer + PCV",
    objects: [
      {
        id: "ui",
        name: "PCS Admin UI",
        kind: "API",
        subtitle: "React + NestJS",
        pattern: "Validate / Diff / Cross-Env Pull",
        contract: "POST /admin/rates/publish (dev -> stage -> prod)",
        guardrail: "Preserves field datatypes & trims bulk UI entries",
        x: 15,
        y: 26,
      },
      {
        id: "okta",
        name: "Okta Auth",
        kind: "AUTH",
        subtitle: "SSO + Rate Limit",
        pattern: "Role-Gated Issuer",
        contract: "verifyIssuer(oktaToken, env='prod')",
        guardrail: "Prod issuer granted stage access; login rate-limited",
        x: 15,
        y: 76,
      },
      {
        id: "golden",
        name: "Golden Test Runner",
        kind: "LRU",
        subtitle: "Regression Suite",
        pattern: "Wide-Row & CSV Golden Diff",
        contract: "runGoldenTests(sheetJson, version): DiffReport",
        guardrail: "Surfaces exact cell mismatches in UI before publish",
        x: 47,
        y: 26,
      },
      {
        id: "ai",
        name: "AI PR Reviewer",
        kind: "EXT",
        subtitle: "pcs-code-review.yml",
        pattern: "CI Breaking-Change Detector",
        contract: "analyzeConfigDiff(prDiff): BreakingRisk[]",
        guardrail: "Flags breaking rate/schema changes on config PRs",
        x: 47,
        y: 76,
      },
      {
        id: "db",
        name: "PCV + AST Store",
        kind: "DB",
        subtitle: "Postgres Streams",
        pattern: "Streaming sheetsJson + AST",
        contract: "streamToDB(sheetsJson) & lock(ppuVersion)",
        guardrail: "Streams JSON to avoid OOM; locks PCV for reproducibility",
        x: 82,
        y: 50,
      },
    ],
    edges: [
      { id: "ui-okta", from: "ui", to: "okta", label: "Okta SSO", dashed: true },
      { id: "ui-golden", from: "ui", to: "golden", label: "1. golden diff" },
      { id: "golden-ai", from: "golden", to: "ai", label: "2. AI review", dashed: true },
      { id: "golden-db", from: "golden", to: "db", label: "3. stream PCV" },
    ],
    actions: [
      {
        id: "publish_ok",
        label: "Publish + Golden Pass",
        variant: "primary",
        steps: [
          { nodeId: "ui", state: "active", hopMs: 4, logLevel: "INFO", logMsg: "Analyst triggered 'diff against active sheet' in PCS Admin UI" },
          { nodeId: "okta", edgeId: "ui-okta", state: "hit", edgeState: "hit", hopMs: 9, logLevel: "OK", logMsg: "Okta verified prod/stage issuer permissions" },
          { nodeId: "golden", edgeId: "ui-golden", state: "hit", edgeState: "hit", hopMs: 38, logLevel: "OK", logMsg: "CSV & wide-row Golden Tests passed (0 regressions)" },
          { nodeId: "ai", edgeId: "golden-ai", state: "hit", edgeState: "hit", hopMs: 110, logLevel: "OK", logMsg: "pcs-code-review.yml: 0 breaking changes detected" },
          { nodeId: "db", edgeId: "golden-db", state: "hit", edgeState: "hit", hopMs: 24, logLevel: "OK", logMsg: "Streamed sheetsJson + AST JSON to Postgres; PCV locked" },
        ],
      },
      {
        id: "ai_block",
        label: "AI Reviewer Catch",
        variant: "danger",
        steps: [
          { nodeId: "ui", state: "active", hopMs: 4, logLevel: "INFO", logMsg: "Config PR modifies BGA decrease factor datatype" },
          { nodeId: "golden", edgeId: "ui-golden", state: "error", edgeState: "error", hopMs: 29, logLevel: "ERR", logMsg: "Golden Test mismatch on BGA 5026 term band" },
          { nodeId: "ai", edgeId: "golden-ai", state: "error", edgeState: "error", hopMs: 95, logLevel: "ERR", logMsg: "AI PR Reviewer flagged breaking change -> publish blocked" },
          { nodeId: "db", state: "bypassed", hopMs: 0, logLevel: "OK", logMsg: "Production PCV untouched (0 customer impact)" },
        ],
      },
    ],
  },
  {
    id: "aiops",
    tabLabel: "6. Observability + Health",
    title: "Reliability Ops: 5,719-Monitor Audit, PagerDuty & Daily Health Report",
    objects: [
      {
        id: "dd",
        name: "Datadog + PagerDuty",
        kind: "EXT",
        subtitle: "5,719 Monitors",
        pattern: "SLO + PagerDuty Mapping",
        contract: "querySLOs(services, window='7d')",
        guardrail: "Verifies real on-call paging coverage per service",
        x: 15,
        y: 26,
      },
      {
        id: "n8n",
        name: "Health Summarizer",
        kind: "API",
        subtitle: "Automated Task",
        pattern: "Plain-English Root Cause",
        contract: "summarizeHealth(dashboards, alerts): HealthDigest",
        guardrail: "Labels likely cause & business effect for each alert",
        x: 47,
        y: 26,
      },
      {
        id: "slack",
        name: "Slack Alert Channel",
        kind: "LB",
        subtitle: "08:00 IST Digest",
        pattern: "Actionable Daily Report",
        contract: "postDailyHealth(summary, affectedServices)",
        guardrail: "Surfaces SLO breaches cleanly without alert fatigue",
        x: 82,
        y: 26,
      },
      {
        id: "reconcile",
        name: "Feed Reconciler",
        kind: "LRU",
        subtitle: "6,290 Policies",
        pattern: "50-State Parity Check",
        contract: "reconcileCarrierFeed(policies[6290]): MismatchReport",
        guardrail: "Explained ~98% mismatches; isolated edge cases for product",
        x: 47,
        y: 76,
      },
      {
        id: "syncdb",
        name: "Audit & Runbooks",
        kind: "DB",
        subtitle: "On-Call Mapping",
        pattern: "Error-to-Code Handover",
        contract: "mapErrorToServiceOwner(errorCode): Runbook",
        guardrail: "Maps every critical error directly to owning service & fix",
        x: 82,
        y: 76,
      },
    ],
    edges: [
      { id: "dd-n8n", from: "dd", to: "n8n", label: "SLOs + alerts" },
      { id: "n8n-slack", from: "n8n", to: "slack", label: "08:00 digest" },
      { id: "n8n-reconcile", from: "n8n", to: "reconcile", label: "feed audit", dashed: true },
      { id: "reconcile-sync", from: "reconcile", to: "syncdb", label: "log findings" },
    ],
    actions: [
      {
        id: "exec_pdf",
        label: "Run Daily Health",
        variant: "primary",
        steps: [
          { nodeId: "dd", state: "active", hopMs: 45, logLevel: "INFO", logMsg: "Queried SLOs & 5,719-monitor PagerDuty coverage" },
          { nodeId: "n8n", edgeId: "dd-n8n", state: "hit", edgeState: "hit", hopMs: 28, logLevel: "OK", logMsg: "Classified red/amber items with likely cause & effect" },
          { nodeId: "slack", edgeId: "n8n-slack", state: "hit", edgeState: "hit", hopMs: 19, logLevel: "OK", logMsg: "Posted 08:00 IST plain-English health summary to Slack" },
        ],
      },
      {
        id: "quote_sync",
        label: "Audit 6,290 Policies",
        variant: "secondary",
        steps: [
          { nodeId: "reconcile", state: "active", hopMs: 65, logLevel: "INFO", logMsg: "Audited 6,290 carrier policies (~98% explained via DOB age)" },
          { nodeId: "syncdb", edgeId: "reconcile-sync", state: "hit", edgeState: "hit", hopMs: 22, logLevel: "OK", logMsg: "Categorized remaining edge cases & updated runbooks" },
        ],
      },
    ],
  },
];

function ObjectIcon({ kind }: { kind: ObjectKind }) {
  switch (kind) {
    case "LB":
      return <Network className="h-4 w-4 text-blue-400" />;
    case "API":
      return <Server className="h-4 w-4 text-zinc-200" />;
    case "LRU":
      return <Cpu className="h-4 w-4 text-emerald-400" />;
    case "REDIS":
      return <Layers className="h-4 w-4 text-rose-400" />;
    case "DB":
      return <Database className="h-4 w-4 text-amber-400" />;
    case "AUTH":
      return <ShieldCheck className="h-4 w-4 text-emerald-400" />;
    case "EXT":
      return <Globe className="h-4 w-4 text-purple-400" />;
  }
}

const NODE_STATE_STYLE: Record<NodeState, string> = {
  idle: "border-zinc-800 bg-[#0c0c0f]",
  active: "border-blue-500 bg-[#0f172a] shadow-[0_0_18px_rgba(59,130,246,0.22)]",
  hit: "border-emerald-500 bg-[#071a12] shadow-[0_0_18px_rgba(34,197,94,0.18)]",
  bypassed: "border-zinc-800/60 bg-[#09090B]/70 opacity-50",
  error: "border-red-500 bg-[#1f0b0e] shadow-[0_0_18px_rgba(239,68,68,0.22)]",
  fallback: "border-amber-500 bg-[#1c1406] shadow-[0_0_18px_rgba(245,158,11,0.2)]",
};

const EDGE_STROKE: Record<EdgeState, string> = {
  idle: "#27272a",
  active: "#3b82f6",
  hit: "#22c55e",
  error: "#ef4444",
  fallback: "#f59e0b",
};

export function ControlPlaneSimulator() {
  const [scenarioId, setScenarioId] = useState<ScenarioId>("cache");
  const scenario = SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0];

  const [view3d, setView3d] = useState<boolean>(true);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [inspectorModalOpen, setInspectorModalOpen] = useState<boolean>(false);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [dragMode, setDragMode] = useState<"pan" | "rotate" | "wire">("pan");
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState<number>(0.86);
  const [orbit, setOrbit] = useState<{ rx: number; rz: number }>({ rx: 28, rz: -6 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const dragStartRef = useRef<{
    clientX: number;
    clientY: number;
    panX: number;
    panY: number;
    rx: number;
    rz: number;
    shift: boolean;
  } | null>(null);
  const dragMovedRef = useRef<boolean>(false);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{ dist: number; zoom: number } | null>(null);

  const [selectedId, setSelectedId] = useState<string>(scenario.objects[2].id);
  const [customEdges, setCustomEdges] = useState<SystemEdge[]>(scenario.edges);
  const [wireSourceId, setWireSourceId] = useState<string | null>(null);
  const [faultedNodes, setFaultedNodes] = useState<Record<string, boolean>>({});
  const [nodeStates, setNodeStates] = useState<Record<string, NodeState>>({});
  const [edgeStates, setEdgeStates] = useState<Record<string, EdgeState>>({});
  const [nodeLatencies, setNodeLatencies] = useState<Record<string, number>>({});
  const [totalMs, setTotalMs] = useState<number>(0);
  const [verdict, setVerdict] = useState<{ tone: "ok" | "warn" | "err"; text: string } | null>(null);
  const [logs, setLogs] = useState<{ level: string; msg: string }[]>([
    { level: "INFO", msg: "Run a preset, or switch to 'Wire' mode to connect objects & inject faults." },
  ]);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  };

  useEffect(() => clearTimers, []);

  const switchScenario = (id: ScenarioId) => {
    clearTimers();
    const next = SCENARIOS.find((s) => s.id === id) ?? SCENARIOS[0];
    setScenarioId(id);
    setSelectedId(next.objects[1]?.id ?? next.objects[0].id);
    setCustomEdges(next.edges);
    setWireSourceId(null);
    setFaultedNodes({});
    setNodeStates({});
    setEdgeStates({});
    setNodeLatencies({});
    setTotalMs(0);
    setVerdict(null);
    setLogs([
      { level: "INFO", msg: `Loaded ${next.title}. Wire nodes, toggle faults, or run a flow.` },
    ]);
  };

  const runAction = (action: ScenarioAction) => {
    clearTimers();
    setCustomEdges(scenario.edges);
    setFaultedNodes({});
    setWireSourceId(null);
    setNodeStates({});
    setEdgeStates({});
    setNodeLatencies({});
    setTotalMs(0);
    setVerdict(null);
    setLogs([]);

    action.steps.forEach((step, idx) => {
      const t = setTimeout(() => {
        setNodeStates((prev) => ({ ...prev, [step.nodeId]: step.state }));
        if (step.edgeId && step.edgeState) {
          setEdgeStates((prev) => ({ ...prev, [step.edgeId!]: step.edgeState! }));
        }
        setNodeLatencies((prev) => ({ ...prev, [step.nodeId]: step.hopMs }));
        setTotalMs((prev) => prev + step.hopMs);
        setSelectedId(step.nodeId);
        setLogs((prev) => [...prev.slice(-3), { level: step.logLevel, msg: step.logMsg }]);
      }, idx * 440);
      timersRef.current.push(t);
    });
  };

  const handleNodeClick = (objId: string) => {
    if (dragMovedRef.current) return;
    setSelectedId(objId);

    if (dragMode !== "wire") {
      if (isFullscreen) {
        setInspectorModalOpen(true);
      }
      return;
    }

    if (!wireSourceId) {
      setWireSourceId(objId);
      const srcName = scenario.objects.find((o) => o.id === objId)?.name ?? objId;
      setLogs((prev) => [
        ...prev.slice(-3),
        { level: "INFO", msg: `Wire source: ${srcName}. Click another object to connect/disconnect.` },
      ]);
      return;
    }

    if (wireSourceId === objId) {
      setWireSourceId(null);
      return;
    }

    const existing = customEdges.find(
      (e) => e.from === wireSourceId && e.to === objId
    );
    const srcName = scenario.objects.find((o) => o.id === wireSourceId)?.name ?? wireSourceId;
    const dstName = scenario.objects.find((o) => o.id === objId)?.name ?? objId;

    if (existing) {
      setCustomEdges((prev) => prev.filter((e) => e.id !== existing.id));
      setLogs((prev) => [
        ...prev.slice(-3),
        { level: "WARN", msg: `Removed edge: ${srcName} -> ${dstName}` },
      ]);
    } else {
      const newEdge: SystemEdge = {
        id: `custom-${wireSourceId}-${objId}`,
        from: wireSourceId,
        to: objId,
        label: "custom call",
        dashed: true,
      };
      setCustomEdges((prev) => [...prev, newEdge]);
      setLogs((prev) => [
        ...prev.slice(-3),
        { level: "OK", msg: `Connected: ${srcName} -> ${dstName}` },
      ]);
    }
    setWireSourceId(null);
  };

  const removeEdge = (edgeId: string) => {
    const edge = customEdges.find((e) => e.id === edgeId);
    if (!edge) return;
    const srcName = scenario.objects.find((o) => o.id === edge.from)?.name ?? edge.from;
    const dstName = scenario.objects.find((o) => o.id === edge.to)?.name ?? edge.to;
    setCustomEdges((prev) => prev.filter((e) => e.id !== edgeId));
    setEdgeStates((prev) => {
      const next = { ...prev };
      delete next[edgeId];
      return next;
    });
    setLogs((prev) => [
      ...prev.slice(-3),
      { level: "WARN", msg: `Removed connection: ${srcName} -> ${dstName}` },
    ]);
  };

  const toggleNodeFault = (objId: string) => {
    const nextFault = !faultedNodes[objId];
    setFaultedNodes((prev) => ({ ...prev, [objId]: nextFault }));
    setNodeStates((prev) => ({
      ...prev,
      [objId]: nextFault ? "error" : "idle",
    }));
    const name = scenario.objects.find((o) => o.id === objId)?.name ?? objId;
    setLogs((prev) => [
      ...prev.slice(-3),
      {
        level: nextFault ? "ERR" : "OK",
        msg: nextFault
          ? `Fault injected: ${name} is now DOWN / 503`
          : `Recovered: ${name} is back HEALTHY`,
      },
    ]);
  };

  const runCustomFlow = () => {
    clearTimers();
    setWireSourceId(null);
    setNodeStates({});
    setEdgeStates({});
    setNodeLatencies({});
    setTotalMs(0);
    setVerdict(null);
    setLogs([]);

    const entry = scenario.objects[0];
    const visited = new Set<string>([entry.id]);
    const queue: { nodeId: string; viaEdge?: SystemEdge }[] = [{ nodeId: entry.id }];
    const steps: HopStep[] = [];
    const hitIds = new Set<string>();
    const hitKinds = new Set<ObjectKind>();
    let sawFault = false;

    const hopCost: Record<ObjectKind, number> = {
      LB: 2,
      API: 8,
      LRU: 1,
      REDIS: 16,
      DB: 42,
      AUTH: 12,
      EXT: 180,
    };

    while (queue.length > 0) {
      const current = queue.shift()!;
      const obj = scenario.objects.find((o) => o.id === current.nodeId);
      if (!obj) continue;

      const isFaulted = Boolean(faultedNodes[obj.id]);
      if (isFaulted) {
        sawFault = true;
        steps.push({
          nodeId: obj.id,
          edgeId: current.viaEdge?.id,
          state: "error",
          edgeState: "error",
          hopMs: 120,
          logLevel: "ERR",
          logMsg: `${obj.name} is DOWN/503 — downstream path blocked`,
        });
        continue;
      }

      hitIds.add(obj.id);
      hitKinds.add(obj.kind);
      const cost = hopCost[obj.kind] ?? 10;
      steps.push({
        nodeId: obj.id,
        edgeId: current.viaEdge?.id,
        state: obj.kind === "LRU" || obj.kind === "AUTH" ? "hit" : "active",
        edgeState: current.viaEdge ? "hit" : undefined,
        hopMs: cost,
        logLevel: "OK",
        logMsg: `${obj.name} (${obj.kind}) processed hop (+${cost}ms)`,
      });

      const outgoing = customEdges.filter((e) => e.from === obj.id);
      for (const edge of outgoing) {
        if (!visited.has(edge.to)) {
          visited.add(edge.to);
          queue.push({ nodeId: edge.to, viaEdge: edge });
        }
      }
    }

    // Evaluate scenario-specific architectural invariants
    const blockedNodeIds = new Set<string>();
    let computedVerdict: { tone: "ok" | "warn" | "err"; text: string } = {
      tone: "ok",
      text: `Healthy Topology: Traversed ${steps.length} objects cleanly.`,
    };

    if (steps.length < 2 && !sawFault) {
      computedVerdict = {
        tone: "warn",
        text: "Disconnected Graph: Wire outgoing edges from the entry node to trace a flow.",
      };
    } else if (scenarioId === "pcs") {
      if (!hitIds.has("okta") && (hitIds.has("golden") || hitIds.has("db"))) {
        blockedNodeIds.add("golden");
        blockedNodeIds.add("db");
        computedVerdict = {
          tone: "err",
          text: "Unauthorized Publish (401): Cannot run Golden Tests or publish to PCV + AST Store without Okta Auth!",
        };
      } else if (hitIds.has("db") && !hitIds.has("golden")) {
        blockedNodeIds.add("db");
        computedVerdict = {
          tone: "err",
          text: "Unsafe Publish: Bypassed Golden Test Runner — risking production rate regressions!",
        };
      } else if (hitIds.has("db") && !hitIds.has("ai")) {
        computedVerdict = {
          tone: "warn",
          text: "No AI Breaking-Change Gate: Published without pcs-code-review.yml check.",
        };
      } else if (sawFault) {
        computedVerdict = {
          tone: "err",
          text: "Publish Blocked: A critical node in the PCS Admin pipeline is DOWN.",
        };
      }
    } else if (scenarioId === "auth") {
      if ((hitIds.has("profile") || hitIds.has("db")) && (!hitIds.has("hydra") || !hitIds.has("gateway"))) {
        blockedNodeIds.add("profile");
        blockedNodeIds.add("db");
        computedVerdict = {
          tone: "err",
          text: "Security Violation (401/403): Reached Profile Service / PII DB without Ory Hydra OAuth 2.0 + Internal Gateway!",
        };
      } else if (hitIds.has("db") && !hitIds.has("profile")) {
        blockedNodeIds.add("db");
        computedVerdict = {
          tone: "err",
          text: "RBAC Bypass: Direct PII DB access without Profile Service role-based actor check!",
        };
      } else if (sawFault) {
        computedVerdict = {
          tone: "err",
          text: "Auth Blocked (403/503): Identity or gateway boundary failed.",
        };
      }
    } else if (scenarioId === "cache") {
      if ((hitIds.has("lru") || hitIds.has("redis") || hitIds.has("db")) && !hitIds.has("api")) {
        blockedNodeIds.add("lru");
        blockedNodeIds.add("redis");
        blockedNodeIds.add("db");
        computedVerdict = {
          tone: "err",
          text: "Invalid Architecture: Load Balancer cannot query Cache/DB directly without Product Config API!",
        };
      } else if (hitIds.has("db") && !hitIds.has("lru") && !hitIds.has("redis")) {
        computedVerdict = {
          tone: "warn",
          text: "Uncached DB Hit: Direct to Postgres without LRU/Redis risks connection pool exhaustion.",
        };
      } else if (sawFault && (hitIds.has("lru") || hitIds.has("redis") || hitIds.has("db"))) {
        computedVerdict = {
          tone: "warn",
          text: "Partial Degradation: Cache/node failed, but fallback path stayed alive.",
        };
      } else if (sawFault) {
        computedVerdict = {
          tone: "err",
          text: "Outage (503): Critical path failed with no fallback edge.",
        };
      }
    } else if (scenarioId === "routing") {
      if ((hitIds.has("carrier") || hitIds.has("db")) && !hitIds.has("api")) {
        blockedNodeIds.add("carrier");
        blockedNodeIds.add("db");
        computedVerdict = {
          tone: "err",
          text: "Invalid Topology: Istio Gateway must pass through Routing Engine before Carrier/DB.",
        };
      } else if (faultedNodes["carrier"] && !hitIds.has("db")) {
        computedVerdict = {
          tone: "err",
          text: "Client 500 Outage: Carrier API failed and no fallback route exists to Postgres Audit DB.",
        };
      } else if (hitIds.has("carrier") && !hitIds.has("shadow")) {
        computedVerdict = {
          tone: "warn",
          text: "Unvalidated Routing: Shadow Runner bypassed (no 1M+ request parity diff).",
        };
      } else if (sawFault && hitIds.has("db")) {
        computedVerdict = {
          tone: "warn",
          text: "Resilient Fallback: Carrier API failed, but fallback routing persisted trace cleanly.",
        };
      }
    } else if (scenarioId === "docs") {
      if (hitIds.has("links") && !hitIds.has("queue")) {
        computedVerdict = {
          tone: "warn",
          text: "Sync Bottleneck: Bypassing Slow-Queue Worker blocks fast-path PDF generation.",
        };
      } else if (hitIds.has("queue") && !hitIds.has("kafka")) {
        computedVerdict = {
          tone: "warn",
          text: "Missing Event: Kafka Avro trigger & mock-baggage propagation skipped.",
        };
      } else if (sawFault) {
        computedVerdict = {
          tone: "err",
          text: "Document Pipeline Error: Worker or client node failed.",
        };
      }
    } else if (scenarioId === "aiops") {
      if (hitIds.has("slack") && !hitIds.has("n8n")) {
        blockedNodeIds.add("slack");
        computedVerdict = {
          tone: "err",
          text: "Invalid Flow: Datadog cannot format Executive PDF without n8n Report Engine.",
        };
      } else if (hitIds.has("syncdb") && !hitIds.has("reconcile")) {
        blockedNodeIds.add("syncdb");
        computedVerdict = {
          tone: "err",
          text: "Unsafe Quote Sync: Cannot sync quotes without running 6,290-policy TruStage reconciliation first!",
        };
      } else if (sawFault) {
        computedVerdict = {
          tone: "err",
          text: "Automation Error: Telemetry or n8n pipeline node is down.",
        };
      }
    }

    steps.forEach((step, idx) => {
      const t = setTimeout(() => {
        const isSecurityOrInvariantBlock = blockedNodeIds.has(step.nodeId);

        setNodeStates((prev) => ({
          ...prev,
          [step.nodeId]: isSecurityOrInvariantBlock ? "error" : step.state,
        }));
        if (step.edgeId && step.edgeState) {
          setEdgeStates((prev) => ({
            ...prev,
            [step.edgeId!]: isSecurityOrInvariantBlock ? "error" : step.edgeState!,
          }));
        }
        setNodeLatencies((prev) => ({ ...prev, [step.nodeId]: step.hopMs }));
        setTotalMs((prev) => prev + step.hopMs);
        setSelectedId(step.nodeId);
        setLogs((prev) => [
          ...prev.slice(-3),
          {
            level: isSecurityOrInvariantBlock ? "ERR" : step.logLevel,
            msg: isSecurityOrInvariantBlock
              ? `BLOCKED at ${step.nodeId}: missing upstream auth/invariant`
              : step.logMsg,
          },
        ]);

        if (idx === steps.length - 1) {
          setVerdict(computedVerdict);
        }
      }, idx * 400);
      timersRef.current.push(t);
    });
  };

  const resetCamera = () => {
    setPan({ x: 0, y: 0 });
    setZoom(view3d ? 0.86 : 1);
    setOrbit({ rx: 28, rz: -6 });
  };

  const toggleViewMode = (is3d: boolean) => {
    setView3d(is3d);
    setPan({ x: 0, y: 0 });
    setZoom(is3d ? 0.86 : 1);
    setOrbit({ rx: 28, rz: -6 });
  };

  const adjustZoom = (delta: number) => {
    setZoom((z) => Math.min(1.65, Math.max(0.6, Number((z + delta).toFixed(2)))));
  };

  const rotateBy = (deltaRz: number) => {
    if (!view3d) setView3d(true);
    setOrbit((o) => ({ ...o, rz: o.rz + deltaRz }));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2) {
      const [p1, p2] = Array.from(pointersRef.current.values());
      const dist = Math.hypot(p1.x - p2.x, p1.y - p2.y);
      pinchStartRef.current = { dist: Math.max(1, dist), zoom };
      dragStartRef.current = null;
      dragMovedRef.current = true;
      setIsDragging(true);
      return;
    }

    if (e.button !== 0 && e.button !== 2) return;
    if (dragMode === "wire") return;
    dragMovedRef.current = false;
    setIsDragging(true);
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      panX: pan.x,
      panY: pan.y,
      rx: orbit.rx,
      rz: orbit.rz,
      shift: e.shiftKey || e.button === 2 || (dragMode === "rotate" && view3d),
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointersRef.current.has(e.pointerId)) {
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    if (pointersRef.current.size >= 2 && pinchStartRef.current) {
      const [p1, p2] = Array.from(pointersRef.current.values());
      const dist = Math.hypot(p1.x - p2.x, p1.y - p2.y);
      const nextZoom = pinchStartRef.current.zoom * (dist / pinchStartRef.current.dist);
      setZoom(Math.min(1.85, Math.max(0.55, Number(nextZoom.toFixed(2)))));
      return;
    }

    if (!dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.clientX;
    const dy = e.clientY - dragStartRef.current.clientY;
    const threshold = e.pointerType === "touch" ? 12 : 4;
    if (Math.hypot(dx, dy) <= threshold && !dragMovedRef.current) {
      return;
    }
    dragMovedRef.current = true;
    if (dragStartRef.current.shift && view3d) {
      setOrbit({
        rx: Math.min(65, Math.max(0, dragStartRef.current.rx - dy * 0.25)),
        rz: Math.min(180, Math.max(-180, dragStartRef.current.rz + dx * 0.3)),
      });
    } else {
      setPan({
        x: dragStartRef.current.panX + dx,
        y: dragStartRef.current.panY + dy,
      });
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }
    if (pointersRef.current.size === 0) {
      dragStartRef.current = null;
      setIsDragging(false);
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    adjustZoom(e.deltaY < 0 ? 0.08 : -0.08);
  };

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreen(false);
        try {
          (screen.orientation as ScreenOrientation & { unlock?: () => void })?.unlock?.();
        } catch {
          // Ignore orientation unlock errors
        }
      }
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const enterFullscreen = async () => {
    setIsFullscreen(true);
    try {
      if (stageRef.current && !document.fullscreenElement) {
        await stageRef.current.requestFullscreen();
      }
      await (
        screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> }
      )?.lock?.("landscape");
    } catch {
      // Fallback to CSS fixed inset-0 fullscreen when Fullscreen/Orientation API is restricted (e.g. iOS Safari)
    }
  };

  const exitFullscreen = async () => {
    setIsFullscreen(false);
    setInspectorModalOpen(false);
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
      (screen.orientation as ScreenOrientation & { unlock?: () => void })?.unlock?.();
    } catch {
      // Ignore exit errors
    }
  };

  const reset = () => {
    clearTimers();
    setCustomEdges(scenario.edges);
    setWireSourceId(null);
    setFaultedNodes({});
    setNodeStates({});
    setEdgeStates({});
    setNodeLatencies({});
    setTotalMs(0);
    setVerdict(null);
    setLogs([
      { level: "INFO", msg: "Topology & simulator reset. Wire nodes, inject faults, or run a preset." },
    ]);
  };

  const selectedObject =
    scenario.objects.find((o) => o.id === selectedId) ?? scenario.objects[0];

  const getObject = (id: string) => scenario.objects.find((o) => o.id === id);

  const renderInspectorBody = () => (
    <div className="mt-3 space-y-3 text-xs">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-mono text-sm font-semibold text-zinc-100">
            {selectedObject.name}
          </p>
          <p className="text-zinc-400">{selectedObject.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => toggleNodeFault(selectedObject.id)}
          className={`inline-flex shrink-0 items-center gap-1 rounded border px-2 py-1 font-mono text-[10px] transition-colors ${
            faultedNodes[selectedObject.id]
              ? "border-red-500/40 bg-red-500/15 text-red-300 hover:bg-red-500/25"
              : "border-zinc-700 bg-zinc-900 text-zinc-300 hover:border-zinc-600"
          }`}
          title="Toggle simulated 503/outage on this object"
        >
          <Power className="h-3 w-3" />
          {faultedNodes[selectedObject.id] ? "Down (503)" : "Healthy"}
        </button>
      </div>

      <div>
        <span className="font-mono text-[10px] text-zinc-500">
          DATA STRUCTURE / PATTERN
        </span>
        <p className="mt-0.5 font-mono text-zinc-200">{selectedObject.pattern}</p>
      </div>

      <div>
        <span className="font-mono text-[10px] text-zinc-500">
          INTERFACE CONTRACT
        </span>
        <pre className="mt-1 overflow-x-auto rounded border border-zinc-800 bg-[#111114] p-2 font-mono text-[11px] text-emerald-300">
          {selectedObject.contract}
        </pre>
      </div>

      <div>
        <span className="font-mono text-[10px] text-zinc-500">
          FAILURE GUARDRAIL
        </span>
        <p className="mt-0.5 leading-relaxed text-zinc-300">
          {selectedObject.guardrail}
        </p>
      </div>

      <div className="border-t border-zinc-800 pt-3">
        <span className="font-mono text-[10px] text-zinc-500">
          ACTIVE CONNECTIONS
        </span>
        <div className="mt-1.5 space-y-1">
          {customEdges.filter(
            (e) => e.from === selectedObject.id || e.to === selectedObject.id
          ).length === 0 ? (
            <p className="font-mono text-[11px] text-zinc-600">
              No connections (use Wire mode)
            </p>
          ) : (
            customEdges
              .filter(
                (e) => e.from === selectedObject.id || e.to === selectedObject.id
              )
              .map((e) => {
                const peerId = e.from === selectedObject.id ? e.to : e.from;
                const peerName =
                  scenario.objects.find((o) => o.id === peerId)?.name ?? peerId;
                const dir = e.from === selectedObject.id ? "→" : "←";
                return (
                  <div
                    key={e.id}
                    className="flex items-center justify-between gap-2 rounded border border-zinc-800/80 bg-[#111114] px-2 py-1 font-mono text-[11px]"
                  >
                    <span className="truncate text-zinc-300">
                      {dir} {peerName}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeEdge(e.id)}
                      className="shrink-0 rounded p-0.5 text-zinc-500 hover:bg-red-500/15 hover:text-red-400"
                      title="Remove connection"
                      aria-label={`Remove connection with ${peerName}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                );
              })
          )}
        </div>
      </div>
    </div>
  );

  return (
    <section
      id="simulator"
      ref={stageRef}
      className={
        isFullscreen
          ? "fixed inset-0 z-50 h-[100dvh] w-[100vw] overflow-hidden bg-[#070709]"
          : "mx-auto max-w-6xl px-4 pt-12 sm:px-6"
      }
    >
      <div
        className={
          isFullscreen
            ? "relative h-full w-full"
            : "rounded-xl border border-zinc-800 bg-[#111114] p-4 sm:p-6"
        }
      >
        {/* Top Scenario Tabs (hidden in pure Full-Screen mode) */}
        {!isFullscreen && (
        <div className="flex flex-col gap-4 border-b border-zinc-800/80 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="font-mono text-[11px] tracking-wider text-zinc-500">
              INTERACTIVE LLD &amp; FLOW GRID
            </span>
            <h2 className="mt-1 text-base font-medium text-zinc-100">{scenario.title}</h2>
          </div>

          <div className="flex flex-wrap gap-1 rounded-lg border border-zinc-800 bg-[#09090B] p-1 font-mono text-xs">
            {SCENARIOS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => switchScenario(s.id)}
                className={`rounded-md px-2.5 py-1 transition-colors ${
                  s.id === scenarioId
                    ? "bg-zinc-800 text-white"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                {s.tabLabel}
              </button>
            ))}
          </div>
        </div>
        )}

        {/* Action Controls (hidden in pure Full-Screen mode) */}
        {!isFullscreen && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={runCustomFlow}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 font-mono text-xs font-medium text-white transition-colors hover:bg-emerald-500"
              title="Traverse your custom wired edges and faulted nodes"
            >
              <Zap className="h-3.5 w-3.5" />
              Run Custom Flow
            </button>
            {scenario.actions.map((action) => (
              <button
                key={action.id}
                type="button"
                onClick={() => runAction(action)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs font-medium transition-colors ${
                  action.variant === "primary"
                    ? "bg-blue-600 text-white hover:bg-blue-500"
                    : action.variant === "danger"
                      ? "border border-red-500/30 bg-red-500/10 text-red-300 hover:bg-red-500/20"
                      : "border border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-zinc-600 hover:text-white"
                }`}
              >
                {action.variant === "danger" ? (
                  <AlertTriangle className="h-3.5 w-3.5" />
                ) : (
                  <Play className="h-3.5 w-3.5" />
                )}
                {action.label}
              </button>
            ))}
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-[#09090B] px-2.5 py-1.5 font-mono text-xs text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
              aria-label="Reset topology and simulator"
              title="Reset topology & faults"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3 font-mono text-xs text-zinc-400">
            <button
              type="button"
              onClick={enterFullscreen}
              className="inline-flex items-center gap-1.5 rounded-lg border border-blue-500/40 bg-blue-500/10 px-2.5 py-1 text-[11px] font-medium text-blue-300 transition-colors hover:bg-blue-500/20"
              title="Open full-screen landscape simulator"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              <span className="md:hidden">Full-Screen (Landscape)</span>
              <span className="hidden md:inline">Full-Screen</span>
            </button>
            <div className="inline-flex rounded-lg border border-zinc-800 bg-[#09090B] p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => toggleViewMode(true)}
                className={`rounded px-2 py-0.5 transition-colors ${
                  view3d ? "bg-zinc-800 text-white" : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                3D Tilt
              </button>
              <button
                type="button"
                onClick={() => toggleViewMode(false)}
                className={`rounded px-2 py-0.5 transition-colors ${
                  !view3d ? "bg-zinc-800 text-white" : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                2D Flat
              </button>
            </div>
              <span>
              Total Hop Latency:{" "}
              <span className="font-semibold text-emerald-400">{totalMs}ms</span>
            </span>
          </div>
        </div>
        )}

        {/* Main Two-Pane 2D Grid Canvas + Inspector */}
        <div
          className={
            isFullscreen
              ? "h-full w-full"
              : "mt-5 grid gap-5 lg:grid-cols-[1fr_270px]"
          }
        >
          <div className={isFullscreen ? "h-full w-full" : "min-w-0 space-y-4"}>
            {/* 2D/3D Grid Canvas (always visible in Full-Screen or md+ viewports) */}
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onPointerLeave={handlePointerUp}
              onContextMenu={(e) => e.preventDefault()}
              onWheel={handleWheel}
              className={`relative touch-none select-none overflow-hidden bg-[#070709] [perspective:1200px] ${
                isFullscreen
                  ? "block h-full w-full"
                  : "hidden h-[430px] rounded-lg border border-zinc-800 md:block"
              } ${isDragging ? "cursor-grabbing" : "cursor-grab"}`}
            >
              {isFullscreen && (
                <div
                  onPointerDown={(e) => e.stopPropagation()}
                  className="pointer-events-auto absolute left-3 right-3 top-3 z-30 flex flex-wrap items-center justify-between gap-2"
                >
                  <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#09090B]/90 p-1 font-mono text-[11px] backdrop-blur-xs">
                    <select
                      value={scenarioId}
                      onChange={(e) => switchScenario(e.target.value as ScenarioId)}
                      aria-label="Select LLD scenario"
                      className="rounded border border-zinc-700 bg-zinc-900 px-2 py-1 text-[11px] text-zinc-100 focus:border-blue-500 focus:outline-none"
                    >
                      {SCENARIOS.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.tabLabel}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={runCustomFlow}
                      className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 font-medium text-white hover:bg-emerald-500"
                    >
                      <Zap className="h-3 w-3" />
                      Run Flow
                    </button>
                    {scenario.actions.map((action) => (
                      <button
                        key={action.id}
                        type="button"
                        onClick={() => runAction(action)}
                        className={`inline-flex items-center gap-1 rounded px-2.5 py-1 font-medium ${
                          action.variant === "primary"
                            ? "bg-blue-600 text-white hover:bg-blue-500"
                            : action.variant === "danger"
                              ? "border border-red-500/30 bg-red-500/15 text-red-300 hover:bg-red-500/25"
                              : "border border-zinc-700 bg-zinc-900 text-zinc-200 hover:bg-zinc-800"
                        }`}
                      >
                        {action.variant === "danger" ? (
                          <AlertTriangle className="h-3 w-3" />
                        ) : (
                          <Play className="h-3 w-3" />
                        )}
                        {action.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={reset}
                      className="rounded border border-zinc-800 px-2 py-1 text-zinc-400 hover:text-white"
                      aria-label="Reset topology"
                    >
                      <RotateCcw className="h-3 w-3" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    {verdict && (
                      <span
                        className={`hidden rounded border px-2.5 py-1 font-mono text-[10px] sm:inline-block ${
                          verdict.tone === "err"
                            ? "border-red-500/40 bg-red-500/15 text-red-300"
                            : verdict.tone === "warn"
                              ? "border-amber-500/40 bg-amber-500/15 text-amber-300"
                              : "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                        }`}
                      >
                        {verdict.text}
                      </span>
                    )}
                    <div className="inline-flex rounded-lg border border-zinc-700 bg-[#09090B]/90 p-0.5 font-mono text-[11px] backdrop-blur-xs">
                      <button
                        type="button"
                        onClick={() => toggleViewMode(true)}
                        className={`rounded px-2 py-1 transition-colors ${
                          view3d ? "bg-zinc-800 text-white" : "text-zinc-400 hover:text-zinc-200"
                        }`}
                      >
                        3D
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleViewMode(false)}
                        className={`rounded px-2 py-1 transition-colors ${
                          !view3d ? "bg-zinc-800 text-white" : "text-zinc-400 hover:text-zinc-200"
                        }`}
                      >
                        2D
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={exitFullscreen}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-[#09090B]/90 px-3 py-1.5 font-mono text-xs font-medium text-zinc-100 backdrop-blur-xs hover:bg-zinc-800"
                    >
                      <Minimize2 className="h-3.5 w-3.5" />
                      Exit
                    </button>
                  </div>
                </div>
              )}
              <div
                className={`bg-control-grid relative h-full w-full [transform-style:preserve-3d] ${
                  isDragging ? "" : "transition-transform duration-300"
                }`}
                style={{
                  transform: view3d
                    ? `translate(${pan.x}px, ${pan.y}px) rotateX(${orbit.rx}deg) rotateZ(${orbit.rz}deg) scale(${zoom})`
                    : `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                }}
              >
                <svg
                  viewBox="0 0 1000 430"
                  preserveAspectRatio="none"
                  className="absolute inset-0 h-full w-full"
                >
                  <defs>
                    {(["idle", "active", "hit", "error", "fallback"] as EdgeState[]).map((st) => (
                      <marker
                        key={st}
                        id={`arrow-${st}`}
                        viewBox="0 0 10 10"
                        refX="8"
                        refY="5"
                        markerWidth="5"
                        markerHeight="5"
                        orient="auto-start-reverse"
                      >
                        <path d="M 0 1 L 10 5 L 0 9 z" fill={EDGE_STROKE[st]} />
                      </marker>
                    ))}
                  </defs>

                  {customEdges.map((edge) => {
                    const fromObj = getObject(edge.from);
                    const toObj = getObject(edge.to);
                    if (!fromObj || !toObj) return null;

                    const x1 = (fromObj.x / 100) * 1000;
                    const y1 = (fromObj.y / 100) * 430;
                    const x2 = (toObj.x / 100) * 1000;
                    const y2 = (toObj.y / 100) * 430;

                    const mx = (x1 + x2) / 2;
                    const my = (y1 + y2) / 2;

                    const eState = edgeStates[edge.id] ?? "idle";
                    const stroke = EDGE_STROKE[eState];
                    const isLive = eState !== "idle";

                    return (
                      <g
                        key={edge.id}
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={() => removeEdge(edge.id)}
                        className="group cursor-pointer"
                      >
                        <title>{`Click to remove connection: ${edge.label}`}</title>
                        <line
                          x1={x1}
                          y1={y1}
                          x2={x2}
                          y2={y2}
                          stroke="transparent"
                          strokeWidth={14}
                        />
                        <line
                          x1={x1}
                          y1={y1}
                          x2={x2}
                          y2={y2}
                          stroke={stroke}
                          strokeWidth={isLive ? 2.8 : 1.5}
                          strokeDasharray={isLive || edge.dashed ? "6 4" : undefined}
                          className={isLive ? "animate-flow-dash" : undefined}
                          markerEnd={`url(#arrow-${eState})`}
                        />
                        <rect
                          x={mx - 48}
                          y={my - 10}
                          width={96}
                          height={20}
                          rx={4}
                          fill="var(--background)"
                          stroke={isLive ? stroke : "var(--border)"}
                          strokeWidth={1}
                        />
                        <text
                          x={mx}
                          y={my + 4}
                          textAnchor="middle"
                          fill={isLive ? "var(--edge-text-live)" : "var(--edge-text)"}
                          fontSize="10"
                          fontFamily="var(--font-geist-mono), monospace"
                        >
                          {edge.label} ×
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {/* Positioned 3D-Extruded System Object Cards */}
                {scenario.objects.map((obj) => {
                  const state = faultedNodes[obj.id] ? "error" : (nodeStates[obj.id] ?? "idle");
                  const hopMs = nodeLatencies[obj.id];
                  const isSelected = obj.id === selectedId;
                  const isWireSource = obj.id === wireSourceId;
                  const isElevated = state === "active" || state === "hit" || isSelected || isWireSource;

                  return (
                    <button
                      key={obj.id}
                      type="button"
                      onPointerDown={(e) => {
                        if (dragMode === "wire") e.stopPropagation();
                      }}
                      onClick={() => handleNodeClick(obj.id)}
                      style={{
                        left: `${obj.x}%`,
                        top: `${obj.y}%`,
                        transform: view3d
                          ? `translate(-50%, -50%) translateZ(${isElevated ? 28 : 14}px)`
                          : "translate(-50%, -50%)",
                        boxShadow: view3d
                          ? "0 8px 0 #18181b, 0 18px 28px rgba(0, 0, 0, 0.65)"
                          : undefined,
                      }}
                      className={`absolute z-10 w-[166px] rounded-lg border p-2.5 text-left transition-all duration-300 hover:brightness-110 ${
                        NODE_STATE_STYLE[state]
                      } ${isWireSource ? "ring-2 ring-emerald-400" : isSelected ? "ring-1 ring-blue-400/80" : ""}`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <ObjectIcon kind={obj.kind} />
                        <span className="rounded bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
                          {obj.kind}
                        </span>
                      </div>
                      <p className="mt-1.5 truncate font-mono text-xs font-semibold text-zinc-100">
                        {obj.name}
                      </p>
                      <div className="mt-1.5 flex items-center justify-between border-t border-zinc-800/70 pt-1.5 font-mono text-[10px]">
                        <span className="uppercase text-zinc-400">{state}</span>
                        <span className="text-zinc-300">
                          {hopMs !== undefined ? `+${hopMs}ms` : "—"}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Floating Camera HUD (Pan / Rotate / Zoom / Reset) */}
              <div
                onPointerDown={(e) => e.stopPropagation()}
                className="pointer-events-auto absolute bottom-2.5 left-2.5 right-2.5 z-20 flex flex-wrap items-center justify-between gap-2"
              >
                <span className="rounded border border-zinc-800/80 bg-[#09090B]/90 px-2 py-1 font-mono text-[10px] text-zinc-500 backdrop-blur-xs">
                  {dragMode === "wire"
                    ? wireSourceId
                      ? "Click target object to toggle connection"
                      : "Wire Mode: Click source object -> target object"
                    : dragMode === "rotate" && view3d
                      ? "Drag to rotate 3D · Scroll to zoom"
                      : `Drag to pan · Scroll to zoom${view3d ? " · Shift+Drag to rotate" : ""}`}
                </span>

                <div className="flex items-center gap-1 rounded-md border border-zinc-800 bg-[#09090B]/90 p-1 font-mono text-[11px] text-zinc-300 backdrop-blur-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setDragMode("wire");
                      setWireSourceId(null);
                      setInspectorModalOpen(false);
                    }}
                    className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] transition-colors ${
                      dragMode === "wire"
                        ? "bg-emerald-600/20 text-emerald-300"
                        : "text-zinc-400 hover:text-zinc-200"
                    }`}
                    title="Click two objects to connect or disconnect them"
                  >
                    <GitBranch className="h-3 w-3" />
                    Wire
                  </button>
                  {view3d && (
                    <>
                      <button
                        type="button"
                        onClick={() => setDragMode("pan")}
                        className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] transition-colors ${
                          dragMode === "pan"
                            ? "bg-zinc-800 text-white"
                            : "text-zinc-400 hover:text-zinc-200"
                        }`}
                        title="Drag to move/pan"
                      >
                        <Hand className="h-3 w-3" />
                        Move
                      </button>
                      <button
                        type="button"
                        onClick={() => setDragMode("rotate")}
                        className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] transition-colors ${
                          dragMode === "rotate"
                            ? "bg-zinc-800 text-white"
                            : "text-zinc-400 hover:text-zinc-200"
                        }`}
                        title="Drag to rotate 3D plane"
                      >
                        <RotateCw className="h-3 w-3" />
                        Rotate
                      </button>
                      <div className="mx-0.5 h-3.5 w-px bg-zinc-800" />
                      <button
                        type="button"
                        onClick={() => rotateBy(-15)}
                        className="rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                        aria-label="Rotate counter-clockwise 15 degrees"
                        title="Rotate -15°"
                      >
                        <RotateCcw className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => rotateBy(15)}
                        className="rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                        aria-label="Rotate clockwise 15 degrees"
                        title="Rotate +15°"
                      >
                        <RotateCw className="h-3 w-3" />
                      </button>
                      <div className="mx-0.5 h-3.5 w-px bg-zinc-800" />
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() => adjustZoom(-0.12)}
                    className="rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                    aria-label="Zoom out"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="min-w-[36px] text-center text-[10px] text-zinc-400">
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => adjustZoom(0.12)}
                    className="rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                    aria-label="Zoom in"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                  <div className="mx-0.5 h-3.5 w-px bg-zinc-800" />
                  <button
                    type="button"
                    onClick={resetCamera}
                    className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] text-zinc-400 hover:bg-zinc-800 hover:text-white"
                    title="Reset camera position, rotation, and zoom"
                  >
                    <LocateFixed className="h-3 w-3" />
                    Reset
                  </button>
                </div>
              </div>

              {/* Fullscreen Floating LLD Object Inspector Modal */}
              {isFullscreen && inspectorModalOpen && (
                <div
                  onPointerDown={(e) => e.stopPropagation()}
                  className="pointer-events-auto absolute inset-0 z-40 flex items-center justify-center bg-black/55 p-4 backdrop-blur-[2px]"
                  onClick={() => setInspectorModalOpen(false)}
                >
                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="max-h-[85vh] w-full max-w-sm overflow-y-auto rounded-xl border border-zinc-700 bg-[#09090B] p-4 shadow-2xl"
                  >
                    <div className="flex items-center justify-between border-b border-zinc-800 pb-2.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] text-zinc-400">
                          LLD OBJECT INSPECTOR
                        </span>
                        <span className="rounded border border-zinc-800 bg-[#111114] px-1.5 py-0.5 font-mono text-[10px] text-blue-400">
                          {selectedObject.kind}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setInspectorModalOpen(false)}
                        className="rounded p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                        aria-label="Close object inspector"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    {renderInspectorBody()}
                  </div>
                </div>
              )}
            </div>

            {/* Mobile Compact Fallback (when not in Full-Screen) */}
            {!isFullscreen && (
              <div className="space-y-3 md:hidden">
                <button
                  type="button"
                  onClick={enterFullscreen}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-blue-500/40 bg-blue-500/10 px-4 py-2.5 font-mono text-xs font-medium text-blue-300 transition-colors hover:bg-blue-500/20"
                >
                  <Maximize2 className="h-4 w-4" />
                  Open Full-Screen 3D Grid (Landscape)
                </button>
                <div className="grid gap-2 sm:grid-cols-2">
                  {scenario.objects.map((obj) => {
                    const state = faultedNodes[obj.id] ? "error" : (nodeStates[obj.id] ?? "idle");
                    const hopMs = nodeLatencies[obj.id];
                    const isSelected = obj.id === selectedId;

                    return (
                      <button
                        key={obj.id}
                        type="button"
                        onClick={() => handleNodeClick(obj.id)}
                        className={`rounded-lg border p-3 text-left ${NODE_STATE_STYLE[state]} ${
                          isSelected ? "ring-1 ring-blue-400/80" : ""
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <ObjectIcon kind={obj.kind} />
                          <span className="font-mono text-[10px] text-zinc-400">
                            {obj.kind} · {hopMs !== undefined ? `+${hopMs}ms` : "—"}
                          </span>
                        </div>
                        <p className="mt-1.5 font-mono text-xs font-semibold text-zinc-100">
                          {obj.name}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {!isFullscreen && verdict && (
              <div
                className={`rounded-lg border px-3.5 py-2.5 font-mono text-xs ${
                  verdict.tone === "err"
                    ? "border-red-500/40 bg-red-500/10 text-red-300"
                    : verdict.tone === "warn"
                      ? "border-amber-500/40 bg-amber-500/10 text-amber-300"
                      : "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                }`}
              >
                {verdict.text}
              </div>
            )}

            {/* Live Trace Stream (hidden in pure Full-Screen mode) */}
            {!isFullscreen && (
            <div className="rounded-lg border border-zinc-800/80 bg-[#09090B] p-3.5 font-mono text-xs">
              <div className="mb-2 flex items-center justify-between text-[11px] text-zinc-500">
                <span>EXECUTION TRACE</span>
                <span>Click any node on the grid to inspect LLD</span>
              </div>
              <div className="space-y-1">
                {logs.map((line, i) => (
                  <div key={`${line.msg}-${i}`} className="flex gap-2 leading-relaxed">
                    <span
                      className={`shrink-0 ${
                        line.level === "ERR"
                          ? "text-red-400"
                          : line.level === "WARN"
                            ? "text-amber-400"
                            : line.level === "OK"
                              ? "text-emerald-400"
                              : "text-blue-400"
                      }`}
                    >
                      [{line.level}]
                    </span>
                    <span className="text-zinc-300">{line.msg}</span>
                  </div>
                ))}
              </div>
            </div>
            )}
          </div>

          {/* LLD Node Inspector (hidden in pure Full-Screen mode) */}
          {!isFullscreen && (
          <aside className="rounded-lg border border-zinc-800 bg-[#09090B] p-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-2.5">
              <span className="font-mono text-[11px] text-zinc-500">
                LLD OBJECT INSPECTOR
              </span>
              <span className="rounded border border-zinc-800 bg-[#111114] px-1.5 py-0.5 font-mono text-[10px] text-blue-400">
                {selectedObject.kind}
              </span>
            </div>

            {renderInspectorBody()}
          </aside>
          )}
        </div>
      </div>
    </section>
  );
}
