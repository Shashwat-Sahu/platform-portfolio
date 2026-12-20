import { CAPABILITIES } from "@/data/portfolio";

const SKILL_PILLS = [
  "TypeScript",
  "Node.js",
  "NestJS",
  "C# / .NET Core",
  "Python",
  "React.js",
  "Next.js",
  "PostgreSQL",
  "Redis",
  "MongoDB",
  "Kafka",
  "Kubernetes",
  "Istio",
  "Docker",
  "Ory Hydra (OAuth 2.0)",
  "Okta",
  "JWT",
  "Datadog",
  "PagerDuty",
  "AWS",
  "Azure",
  "Apache Airflow",
  "WebRTC",
  "SignalR",
];

export function CapabilitiesGrid() {
  return (
    <section id="capabilities" className="mx-auto max-w-5xl px-4 pt-16 sm:px-6">
      <div className="mb-6 flex items-baseline justify-between">
        <h2 className="font-mono text-xs tracking-wider text-zinc-400">
          02 / SKILLS &amp; CAPABILITIES
        </h2>
        <span className="font-mono text-xs text-zinc-500">
          Production-proven across 3+ years
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {CAPABILITIES.map((cap) => (
          <div
            key={cap.domain}
            className="rounded-xl border border-zinc-800 bg-[#111114] p-4"
          >
            <h3 className="border-b border-zinc-800 pb-2.5 font-mono text-xs font-semibold text-zinc-100">
              {cap.domain}
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-zinc-400">
              {cap.items.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-zinc-600" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-xl border border-zinc-800 bg-[#111114] p-4">
        <p className="font-mono text-[11px] tracking-wider text-zinc-500">
          CORE STACK &amp; TECHNOLOGIES
        </p>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {SKILL_PILLS.map((skill) => (
            <span
              key={skill}
              className="rounded-md border border-zinc-800 bg-[#09090B] px-2.5 py-1 font-mono text-xs text-zinc-300"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
