import { CAPABILITIES, CASE_STUDIES, ENGINEERING_NOTES, PROFILE } from "@/data/portfolio";

export async function GET() {
  const lines: string[] = [
    `# ${PROFILE.name} — ${PROFILE.role}`,
    "",
    `> ${PROFILE.headline}`,
    "",
    `- Location: ${PROFILE.location}`,
    `- Availability: ${PROFILE.availability}`,
    `- Email: ${PROFILE.email}`,
    `- GitHub: ${PROFILE.github}`,
    `- LinkedIn: ${PROFILE.linkedin}`,
    `- Structured JSON: /api/profile.json`,
    "",
    "## Target Roles",
    ...PROFILE.targetRoles.map((r) => `- ${r}`),
    "",
    "## Key Impact & Engineering Highlights",
    ...PROFILE.recruiterHighlights.map((h) => `- ${h}`),
    ...PROFILE.engineerHighlights.map((h) => `- ${h}`),
    "",
    "## Core Capabilities",
    ...CAPABILITIES.map((c) => `- **${c.domain}**: ${c.items.join(", ")}`),
    "",
    "## Selected Case Studies",
    ...CASE_STUDIES.map(
      (cs) =>
        `### ${cs.title} (/work/${cs.slug})\n- Category: ${cs.category} | Role: ${cs.role} (${cs.year})\n- Stack: ${cs.stack.join(", ")}\n- Summary: ${cs.summary}\n- Metrics: ${cs.metrics.map((m) => `${m.label}: ${m.value}`).join(" | ")}`
    ),
    "",
    "## Engineering Notes",
    ...ENGINEERING_NOTES.map(
      (n) => `- [${n.tag}] ${n.title} (/notes/${n.slug}) — ${n.summary}`
    ),
  ];

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=300",
    },
  });
}
