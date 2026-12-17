import "server-only";
import { isDemoMode } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { demoProfile } from "@/lib/demo/data";
import { listChallenges, mySubmissions } from "./modules";
import { listResearch } from "./openlab";

export interface PortfolioProject {
  id: string | null;
  title: string;
  description: string | null;
  source: "manual" | "github" | "proofit" | "openlab";
  repo_url: string | null;
  homepage_url: string | null;
  language: string | null;
  stars: number;
  forks: number;
  topics: string[];
  cover_url: string | null;
  featured: boolean;
  score: number | null;
  ng_stars: number;
  starred?: boolean;
  evidence: string | null;
  updated_at: string | null;
}

export interface PortfolioView {
  userId: string;
  name: string;
  headline: string | null;
  bio: string | null;
  avatar_url: string | null;
  cover_url: string | null;
  github_username: string | null;
  links: { website?: string; telegram?: string; linkedin?: string };
  skills: { skill: string; level: string }[];
  languages: string[];
  slug: string | null;
  is_public: boolean;
  projects: PortfolioProject[];
  stats: { projects: number; stars: number; avgScore: number | null; topLanguages: { name: string; count: number }[] };
}

type Row = Record<string, unknown>;
const toProject = (x: Row, score: number | null = null): PortfolioProject => ({
  id: (x.id as string) ?? null,
  title: x.title as string,
  description: (x.description as string) ?? null,
  source: ((x.source as string) ?? "manual") as PortfolioProject["source"],
  repo_url: (x.repo_url as string) ?? null,
  homepage_url: (x.homepage_url as string) ?? null,
  language: (x.language as string) ?? null,
  stars: (x.stars as number) ?? 0,
  forks: (x.forks as number) ?? 0,
  topics: (x.topics as string[]) ?? [],
  cover_url: (x.cover_url as string) ?? null,
  featured: !!x.featured,
  score,
  ng_stars: (x.ng_stars as number) ?? 0,
  evidence: (x.evidence_url as string) ?? null,
  updated_at: (x.repo_updated_at as string) ?? (x.created_at as string) ?? null,
});

function withStats(v: Omit<PortfolioView, "stats">): PortfolioView {
  const scores = v.projects.map((p) => p.score).filter((s): s is number => s !== null);
  const langs = new Map<string, number>();
  v.projects.forEach((p) => p.language && langs.set(p.language, (langs.get(p.language) ?? 0) + 1));
  const projects = [...v.projects].sort((a, b) => Number(b.featured) - Number(a.featured) || b.stars - a.stars);
  return {
    ...v, projects,
    stats: {
      projects: v.projects.length,
      stars: v.projects.reduce((n, p) => n + p.stars, 0),
      avgScore: scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null,
      topLanguages: [...langs.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([name, count]) => ({ name, count })),
    },
  };
}

async function derived(userId: string): Promise<PortfolioProject[]> {
  const [subs, challenges, research] = await Promise.all([mySubmissions(userId), listChallenges(), listResearch()]);
  const fromSubs = subs.filter((s) => s.status === "evaluated").map((s) => {
    const c = challenges.find((x) => x.id === s.challenge_id);
    return toProject({ title: c?.title ?? "Topshiriq", description: s.feedback, source: "proofit", evidence_url: s.links[0]?.url ?? null,
      topics: c ? [c.skill_category] : [], created_at: s.created_at }, s.total_score);
  });
  const fromResearch = research.filter((r) => r.members.some((m) => m.user_id === userId)).map((r) =>
    toProject({ title: r.title, description: r.research_question, source: "openlab", evidence_url: `/openlab/projects/${r.slug}`,
      topics: r.required_skills.slice(0, 3), created_at: r.created_at }));
  return [...fromSubs, ...fromResearch];
}

const DEMO_REPOS: PortfolioProject[] = [
  toProject({ id: "dp1", title: "nextgen", description: "Yoshlar uchun imkoniyatlar ekotizimi — Next.js va Supabase.", source: "github",
    repo_url: "https://github.com/example/nextgen", homepage_url: "https://nextgen-eight-chi.vercel.app", language: "TypeScript", stars: 24, forks: 3,
    topics: ["nextjs", "supabase", "edtech"], featured: true }),
  toProject({ id: "dp2", title: "cyb3x-davomat", description: "Face ID va QR bilan davomat tizimi, Telegram Mini App.", source: "github",
    repo_url: "https://github.com/example/attendance", language: "Python", stars: 11, forks: 1, topics: ["telegram", "security"] }),
  toProject({ id: "dp3", title: "landing-kit", description: "Kichik bizneslar uchun tez yuklanadigan landing sahifalar to'plami.", source: "manual",
    homepage_url: "https://example.org", language: "CSS", topics: ["design", "frontend"] }),
];

export async function getMyPortfolio(userId: string): Promise<PortfolioView> {
  const extra = await derived(userId);
  if (isDemoMode()) {
    return withStats({ userId, name: demoProfile.full_name, headline: demoProfile.headline, bio: demoProfile.bio, avatar_url: null,
      cover_url: null, github_username: null, links: {}, skills: demoProfile.skills, languages: demoProfile.languages,
      slug: "sardor-demo", is_public: false, projects: [...DEMO_REPOS, ...extra] });
  }
  const supabase = await createClient();
  const [{ data: p }, { data: pf }, { data: skills }, { data: projects }] = await Promise.all([
    supabase.from("profiles").select("full_name, headline, bio, languages, avatar_url, cover_url, github_username, social_links").eq("id", userId).single(),
    supabase.from("portfolios").select("slug, is_public").eq("user_id", userId).maybeSingle(),
    supabase.from("user_skills").select("skill, level").eq("user_id", userId),
    supabase.from("portfolio_projects").select("*").eq("user_id", userId).is("submission_id", null).is("research_project_id", null).order("sort"),
  ]);
  return withStats({
    userId, name: p?.full_name ?? "", headline: p?.headline ?? null, bio: p?.bio ?? null, avatar_url: p?.avatar_url ?? null,
    cover_url: p?.cover_url ?? null, github_username: p?.github_username ?? null, links: (p?.social_links as PortfolioView["links"]) ?? {},
    skills: skills ?? [], languages: p?.languages ?? [], slug: pf?.slug ?? null, is_public: pf?.is_public ?? false,
    projects: [...(projects ?? []).map((x) => toProject(x)), ...extra],
  });
}

/** Public portfolio — only shown when the owner made it public. City, age and contacts are never included. */
export async function getPublicPortfolio(slug: string): Promise<PortfolioView | null> {
  if (isDemoMode()) return slug === "sardor-demo" ? { ...(await getMyPortfolio(demoProfile.id)), is_public: true } : null;
  if (!/^[a-z0-9-]{3,40}$/.test(slug)) return null;
  const admin = createAdminClient();
  const { data: pf } = await admin.from("portfolios").select("user_id, slug, is_public").eq("slug", slug).eq("is_public", true).maybeSingle();
  if (!pf) return null;
  const [{ data: p }, { data: skills }, { data: projects }, { data: subs }] = await Promise.all([
    admin.from("profiles").select("full_name, headline, bio, languages, avatar_url, cover_url, github_username, social_links, status").eq("id", pf.user_id).single(),
    admin.from("user_skills").select("skill, level").eq("user_id", pf.user_id),
    admin.from("portfolio_projects").select("*").eq("user_id", pf.user_id).order("sort"),
    admin.from("challenge_submissions").select("id, total_score").eq("user_id", pf.user_id).eq("status", "evaluated"),
  ]);
  if (!p || p.status !== "active") return null;
  const scoreOf = new Map((subs ?? []).map((s) => [s.id, Number(s.total_score)]));
  return withStats({
    userId: pf.user_id, name: p.full_name, headline: p.headline, bio: p.bio, avatar_url: p.avatar_url, cover_url: p.cover_url,
    github_username: p.github_username, links: (p.social_links as PortfolioView["links"]) ?? {}, skills: skills ?? [], languages: p.languages ?? [],
    slug: pf.slug, is_public: true,
    projects: (projects ?? []).map((x) => {
      const src = x.submission_id ? "proofit" : x.research_project_id ? "openlab" : x.source;
      return toProject({ ...x, source: src }, x.submission_id ? scoreOf.get(x.submission_id) ?? null : null);
    }),
  });
}
