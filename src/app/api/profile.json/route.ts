import { NextResponse } from "next/server";
import { CAPABILITIES, CASE_STUDIES, ENGINEERING_NOTES, PROFILE } from "@/data/portfolio";

export async function GET() {
  return NextResponse.json(
    {
      schema: "https://schema.org/Person",
      name: PROFILE.name,
      role: PROFILE.role,
      headline: PROFILE.headline,
      location: PROFILE.location,
      availability: PROFILE.availability,
      targetRoles: PROFILE.targetRoles,
      links: {
        email: PROFILE.email,
        github: PROFILE.github,
        linkedin: PROFILE.linkedin,
        llmsTxt: "/llms.txt",
      },
      highlights: {
        impact: PROFILE.recruiterHighlights,
        architecture: PROFILE.engineerHighlights,
      },
      capabilities: CAPABILITIES,
      caseStudies: CASE_STUDIES.map((cs) => ({
        slug: cs.slug,
        url: `/work/${cs.slug}`,
        category: cs.category,
        title: cs.title,
        role: cs.role,
        year: cs.year,
        stack: cs.stack,
        summary: cs.summary,
        metrics: cs.metrics,
      })),
      notes: ENGINEERING_NOTES.map((n) => ({
        slug: n.slug,
        url: `/notes/${n.slug}`,
        tag: n.tag,
        date: n.date,
        title: n.title,
        summary: n.summary,
      })),
    },
    {
      headers: {
        "Cache-Control": "public, max-age=300",
      },
    }
  );
}
