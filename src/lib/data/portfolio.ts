import "server-only";
import { isDemoMode } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { demoProfile } from "@/lib/demo/data";
import { listChallenges, mySubmissions } from "./modules";
import { listResearch } from "./openlab";

export interface PortfolioView {
  name: string; headline: string | null; bio: string | null; skills: { skill: string; level: string }[]; languages: string[];
  slug: string | null; is_public: boolean;
  projects: { title: string; description: string | null; score: number | null; evidence: string | null; source: string }[];
}

export async function getMyPortfolio(userId: string): Promise<PortfolioView> {
  const [subs, challenges, research] = await Promise.all([mySubmissions(userId), listChallenges(), listResearch()]);
  const fromSubs = subs.filter((s) => s.status === "evaluated").map((s) => {
    const c = challenges.find((x) => x.id === s.challenge_id);
    return { title: c?.title ?? "Topshiriq", description: s.feedback, score: s.total_score, evidence: s.links[0]?.url ?? null, source: "PROOFIT" };
  });
  const fromResearch = research.filter((r) => r.members.some((m) => m.user_id === userId)).map((r) => ({
    title: r.title, description: r.research_question, score: null, evidence: `/openlab/projects/${r.slug}`, source: "OPENLAB" }));
  if (isDemoMode()) {
    return { name: demoProfile.full_name, headline: demoProfile.headline, bio: demoProfile.bio, skills: demoProfile.skills,
      languages: demoProfile.languages, slug: "sardor-demo", is_public: false, projects: [...fromSubs, ...fromResearch] };
  }
  const supabase = await createClient();
  const [{ data: p }, { data: pf }, { data: skills }, { data: extra }] = await Promise.all([
    supabase.from("profiles").select("full_name, headline, bio, languages").eq("id", userId).single(),
    supabase.from("portfolios").select("slug, is_public").eq("user_id", userId).maybeSingle(),
    supabase.from("user_skills").select("skill, level").eq("user_id", userId),
    supabase.from("portfolio_projects").select("title, description, evidence_url, submission_id").eq("user_id", userId).is("submission_id", null).is("research_project_id", null),
  ]);
  return {
    name: p?.full_name ?? "", headline: p?.headline ?? null, bio: p?.bio ?? null, skills: skills ?? [], languages: p?.languages ?? [],
    slug: pf?.slug ?? null, is_public: pf?.is_public ?? false,
    projects: [...fromSubs, ...fromResearch, ...(extra ?? []).map((e) => ({ title: e.title, description: e.description, score: null, evidence: e.evidence_url, source: "Loyiha" }))],
  };
}

/** Public portfolio — only data the owner explicitly published. No city, age or contacts. */
export async function getPublicPortfolio(slug: string): Promise<PortfolioView | null> {
  if (isDemoMode()) return slug === "sardor-demo" ? { ...(await getMyPortfolio(demoProfile.id)), is_public: true } : null;
  const supabase = await createClient();
  const { data: pf } = await supabase.from("portfolios").select("user_id, slug, is_public").eq("slug", slug).eq("is_public", true).maybeSingle();
  if (!pf) return null;
  const [{ data: p }, { data: skills }, { data: projects }] = await Promise.all([
    supabase.from("public_profiles").select("full_name, headline").eq("id", pf.user_id).single(),
    supabase.from("user_skills").select("skill, level").eq("user_id", pf.user_id),
    supabase.from("portfolio_projects").select("title, description, evidence_url, submission:challenge_submissions(total_score)").eq("user_id", pf.user_id).order("sort"),
  ]);
  return {
    name: p?.full_name ?? "", headline: p?.headline ?? null, bio: null, skills: skills ?? [], languages: [], slug: pf.slug, is_public: true,
    projects: (projects ?? []).map((x: Record<string, unknown>) => ({ title: x.title as string, description: x.description as string | null,
      evidence: x.evidence_url as string | null, score: (x.submission as { total_score?: number } | null)?.total_score ?? null, source: x.submission ? "PROOFIT" : "Loyiha" })),
  };
}
