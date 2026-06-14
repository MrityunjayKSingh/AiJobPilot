import { Stagehand } from "@browserbasehq/stagehand";
import OpenAI from "openai";
import { z } from "zod";
import { createBrowserbaseClient } from "@/lib/browserbase";
import type { CompanyDossier } from "@/types";

type ResearchJob = {
  id: string;
  title: string;
  company: string;
  source_url: string | null;
  about_role: string | null;
  matched_skills: string[] | null;
  missing_skills: string[] | null;
};

type ResearchProfile = {
  current_title: string | null;
  experience_level: string | null;
  years_experience: number | null;
  skills: string[] | null;
  work_experience: unknown;
};

type HomepageData = z.infer<typeof homepageSchema>;
type SubPageData = z.infer<typeof subPageSchema>;

const homepageSchema = z.object({
  oneLiner: z.string().describe("What the company does in one sentence"),
  productSummary: z.string().describe("What they build/sell and who it's for"),
  signals: z
    .array(z.string())
    .describe("Funding, notable customers, scale, mission, recent news"),
  pageLinks: z
    .array(
      z.object({
        url: z.string(),
        kind: z.enum([
          "about",
          "careers",
          "blog",
          "engineering",
          "product",
          "team",
          "other",
        ]),
      }),
    )
    .describe("Internal links worth visiting"),
});

const subPageSchema = z.object({
  keyPoints: z.array(z.string()),
  technologies: z
    .array(z.string())
    .describe("Specific languages, frameworks, tools, platforms"),
  valuesOrCulture: z
    .array(z.string())
    .describe("Stated values, working style, team norms"),
  notable: z
    .array(z.string())
    .describe("Customers, funding, scale, projects, awards"),
});

const PREFERRED_KINDS = ["about", "blog", "engineering", "product", "team"];

// Follows Adzuna redirect to resolve the real employer domain
async function deriveHomepageUrl(
  sourceUrl: string | null,
  companyName: string,
): Promise<string> {
  if (sourceUrl) {
    try {
      const res = await fetch(sourceUrl, { redirect: "follow" });
      const finalUrl = new URL(res.url);
      if (!finalUrl.hostname.includes("adzuna")) {
        const parts = finalUrl.hostname.split(".");
        const rootDomain = parts.slice(-2).join(".");
        return `https://${rootDomain}`;
      }
    } catch {
      // Fall through to fallback
    }
  }
  const slug = companyName.toLowerCase().replace(/[^a-z0-9]/g, "");
  return `https://www.${slug}.com`;
}

async function browseCompany(homepageUrl: string): Promise<{
  homepageData: HomepageData | null;
  subPages: SubPageData[];
  visitedUrls: string[];
}> {
  const bb = createBrowserbaseClient();
  const session = await bb.sessions.create({
    projectId: process.env.BROWSERBASE_PROJECT_ID!,
    timeout: 120,
  });

  const stagehand = new Stagehand({
    env: "BROWSERBASE",
    apiKey: process.env.BROWSERBASE_API_KEY!,
    projectId: process.env.BROWSERBASE_PROJECT_ID!,
    browserbaseSessionID: session.id,
    model: { modelName: "gpt-4o", apiKey: process.env.OPENAI_API_KEY! },
    disablePino: true,
  });

  const visitedUrls: string[] = [];

  try {
    await stagehand.init();

    const page = stagehand.context.activePage();
    if (!page) throw new Error("No active page in Browserbase session");

    await page.goto(homepageUrl);
    visitedUrls.push(homepageUrl);

    const homepageData = await stagehand.extract(
      "This is a company's homepage. Capture what the company actually does, who it's for, and any concrete signals (funding, customers, scale, mission, recent launches). Then find the internal links most worth visiting to research them as an employer.",
      homepageSchema,
    );

    if (!homepageData.oneLiner && !homepageData.productSummary) {
      return { homepageData: null, subPages: [], visitedUrls };
    }

    const sorted = [...(homepageData.pageLinks ?? [])].sort((a, b) => {
      const ai = PREFERRED_KINDS.indexOf(a.kind);
      const bi = PREFERRED_KINDS.indexOf(b.kind);
      return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
    });

    const subPages: SubPageData[] = [];
    for (const link of sorted.slice(0, 3)) {
      try {
        await page.goto(link.url);
        visitedUrls.push(link.url);
        const subPageData = await stagehand.extract(
          "Extract substance that helps a candidate understand this company before applying: what they do, their values and how they work, the specific technologies and tools they use, notable projects or customers, and how the team operates. Ignore nav, footers, cookie banners, and generic marketing copy.",
          subPageSchema,
        );
        subPages.push(subPageData);
      } catch {
        // Continue with remaining pages
      }
    }

    return { homepageData, subPages, visitedUrls };
  } finally {
    await stagehand.close();
  }
}

export async function runCompanyResearch(
  job: ResearchJob,
  profile: ResearchProfile,
): Promise<CompanyDossier> {
  const homepageUrl = await deriveHomepageUrl(job.source_url, job.company);

  let companyResearch: { homepage: HomepageData | null; subPages: SubPageData[] } =
    { homepage: null, subPages: [] };
  let visitedUrls: string[] = [];

  try {
    const result = await browseCompany(homepageUrl);
    companyResearch = { homepage: result.homepageData, subPages: result.subPages };
    visitedUrls = result.visitedUrls;
  } catch (err) {
    console.error("[research] browseCompany failed, proceeding with synthesis only:", err);
  }

  try {
    return await synthesize(companyResearch, job, profile, visitedUrls);
  } catch (err) {
    console.error("[research] synthesize failed:", err);
    return {
      companyOverview: `Research for ${job.company} could not be completed at this time. Please try again later.`,
      techStack: [],
      culture: [],
      whyThisRole: "",
      yourEdge: [],
      gapsToAddress: [],
      smartQuestions: [],
      interviewPrep: [],
      sources: visitedUrls,
    };
  }
}

async function synthesize(
  companyResearch: { homepage: unknown; subPages: unknown[] },
  job: ResearchJob,
  profile: ResearchProfile,
  sources: string[],
): Promise<CompanyDossier> {
  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! });

  const systemPrompt = `You are a sharp career strategist preparing a candidate to apply for a specific role.
You are given (a) research collected from the company's own website, (b) the job posting,
and (c) the candidate's profile. Produce a concise, concrete briefing that gives this
specific candidate an edge for this specific role.

Rules:
- Ground every company claim in the provided research or job posting. Never invent
  funding, customers, headcount, or facts. If research was thin, infer carefully from
  the job posting and say what's inferred.
- Be specific to THIS candidate. Connect their actual skills and past work to this
  company's stack, product, and values. No generic advice that would apply to anyone.
- Turn the candidate's missing skills into a strategy: how to frame the gap honestly
  and what adjacent experience to lean on.
- Talking points and questions must reference real things from the research, the kind
  of detail that signals the candidate did their homework.
- Keep every item tight: one or two sentences. No fluff.

Return ONLY valid JSON matching this shape:
{
  "companyOverview": string,
  "techStack": string[],
  "culture": string[],
  "whyThisRole": string,
  "yourEdge": string[],
  "gapsToAddress": string[],
  "smartQuestions": string[],
  "interviewPrep": string[],
  "sources": string[]
}`;

  const userPrompt = `COMPANY RESEARCH (from their website):
${JSON.stringify(companyResearch)}

JOB POSTING:
Title: ${job.title}
Company: ${job.company}
Description: ${job.about_role ?? "Not available"}
Matched skills (already computed): ${(job.matched_skills ?? []).join(", ")}
Missing skills (already computed): ${(job.missing_skills ?? []).join(", ")}

CANDIDATE PROFILE:
Current title: ${profile.current_title ?? "Not specified"}
Experience: ${profile.years_experience ?? "Not specified"} years, level ${profile.experience_level ?? "Not specified"}
Skills: ${(profile.skills ?? []).join(", ")}
Work history: ${JSON.stringify(profile.work_experience)}`;

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    response_format: { type: "json_object" },
    temperature: 0.4,
    max_tokens: 800,
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
  });

  const content = response.choices[0]?.message?.content ?? "{}";
  const parsed = JSON.parse(content) as Partial<CompanyDossier>;

  return {
    companyOverview: parsed.companyOverview ?? "",
    techStack: Array.isArray(parsed.techStack) ? parsed.techStack : [],
    culture: Array.isArray(parsed.culture) ? parsed.culture : [],
    whyThisRole: parsed.whyThisRole ?? "",
    yourEdge: Array.isArray(parsed.yourEdge) ? parsed.yourEdge : [],
    gapsToAddress: Array.isArray(parsed.gapsToAddress) ? parsed.gapsToAddress : [],
    smartQuestions: Array.isArray(parsed.smartQuestions) ? parsed.smartQuestions : [],
    interviewPrep: Array.isArray(parsed.interviewPrep) ? parsed.interviewPrep : [],
    sources:
      sources.length > 0
        ? sources
        : Array.isArray(parsed.sources)
          ? parsed.sources
          : [],
  };
}
