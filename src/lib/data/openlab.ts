import "server-only";
import { isDemoMode } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import {
  demoDatasets, demoMentors, demoNotebook, demoPublications, demoResearch, demoResearchChallenges,
} from "@/lib/demo/data";
import type { Dataset, Mentor, NotebookEntry, Publication, ResearchChallenge, ResearchProject } from "@/types";

const like = (hay: string, q?: string) => !q || hay.toLowerCase().includes(q.toLowerCase());

export async function listResearch(f: { q?: string; category?: string; status?: string; region?: string } = {}): Promise<ResearchProject[]> {
  let items: ResearchProject[];
  if (isDemoMode()) items = demoResearch;
  else {
    const supabase = await createClient();
    const { data } = await supabase.from("research_projects")
      .select("*, owner:public_profiles!research_projects_owner_id_fkey(full_name), members:research_members(user_id, role, profile:public_profiles(full_name))")
      .order("created_at", { ascending: false }).limit(300);
    items = (data ?? []).map((r: Record<string, unknown>) => ({
      ...r,
      owner_name: (r.owner as { full_name?: string })?.full_name ?? "—",
      members: ((r.members as Record<string, unknown>[]) ?? []).map((m) => ({
        user_id: m.user_id, role: m.role, full_name: (m.profile as { full_name?: string })?.full_name ?? "—" })),
    })) as ResearchProject[];
  }
  return items.filter((r) =>
    like(`${r.title} ${r.problem} ${r.required_skills.join(" ")}`, f.q) &&
    (!f.category || r.category === f.category) && (!f.status || r.status === f.status) && (!f.region || r.region_code === f.region));
}

export async function getResearch(slug: string) {
  const all = await listResearch();
  return all.find((r) => r.slug === slug) ?? null;
}

export async function getNotebook(projectId: string): Promise<NotebookEntry[] | null> {
  if (isDemoMode()) return demoNotebook[projectId] ?? [];
  const supabase = await createClient();
  const { data, error } = await supabase.from("notebook_entries")
    .select("id, kind, title, body, created_at, author:public_profiles(full_name)")
    .eq("project_id", projectId).order("created_at", { ascending: false });
  if (error) return null; // not a member → RLS
  return (data ?? []).map((e: Record<string, unknown>) => ({ ...e, author_name: (e.author as { full_name?: string })?.full_name ?? "—" })) as NotebookEntry[];
}

export async function researchRequests(projectId: string) {
  if (isDemoMode()) return [{ id: "rq1", user_name: "Dilshod (demo)", role: "data_analyst", message: "Python va pandas bilan ishlayman.", status: "pending", direction: "request" }];
  const supabase = await createClient();
  const { data } = await supabase.from("research_join_requests")
    .select("id, role, message, status, direction, user:public_profiles!research_join_requests_user_id_fkey(full_name)")
    .eq("project_id", projectId).order("created_at", { ascending: false });
  return (data ?? []).map((r: Record<string, unknown>) => ({ ...r, user_name: (r.user as { full_name?: string })?.full_name ?? "—" })) as {
    id: string; user_name: string; role: string; message: string | null; status: string; direction: string }[];
}

export async function listDatasets(f: { q?: string; category?: string; format?: string } = {}): Promise<Dataset[]> {
  let items: Dataset[];
  if (isDemoMode()) items = demoDatasets;
  else {
    const supabase = await createClient();
    const { data } = await supabase.from("datasets").select("*").eq("status", "published").order("created_at", { ascending: false });
    items = (data ?? []) as Dataset[];
  }
  return items.filter((d) => like(`${d.title} ${d.description} ${d.source_name}`, f.q) &&
    (!f.category || d.category === f.category) && (!f.format || d.format === f.format));
}

export async function getDataset(slug: string) {
  return (await listDatasets()).find((d) => d.slug === slug) ?? null;
}

export async function listPublications(f: { q?: string; reviewed?: string } = {}): Promise<Publication[]> {
  let items: Publication[];
  if (isDemoMode()) items = demoPublications;
  else {
    const supabase = await createClient();
    const { data } = await supabase.from("publications")
      .select("*, authors:publication_authors(position, profile:public_profiles(full_name)), reviewer:public_profiles!publications_reviewer_id_fkey(full_name)")
      .eq("status", "published").order("published_at", { ascending: false });
    items = (data ?? []).map((p: Record<string, unknown>) => ({
      ...p,
      authors: ((p.authors as { position: number; profile: { full_name: string } }[]) ?? [])
        .sort((a, b) => a.position - b.position).map((a) => a.profile?.full_name ?? "—"),
      reviewer_name: (p.reviewer as { full_name?: string })?.full_name ?? null,
    })) as Publication[];
  }
  return items.filter((p) => like(`${p.title} ${p.abstract} ${p.keywords.join(" ")}`, f.q) &&
    (!f.reviewed || (f.reviewed === "1" ? p.review === "mentor_reviewed" : p.review !== "mentor_reviewed")));
}

export async function getPublication(slug: string) {
  return (await listPublications()).find((p) => p.slug === slug) ?? null;
}

export async function listMentors(q?: string): Promise<Mentor[]> {
  let items: Mentor[];
  if (isDemoMode()) items = demoMentors;
  else {
    const supabase = await createClient();
    const { data } = await supabase.from("mentor_profiles").select("*, profile:public_profiles(full_name)").order("verified", { ascending: false });
    items = (data ?? []).map((m: Record<string, unknown>) => ({ ...m, full_name: (m.profile as { full_name?: string })?.full_name ?? "—" })) as Mentor[];
  }
  return items.filter((m) => like(`${m.full_name} ${m.title} ${m.expertise.join(" ")}`, q));
}

export async function listResearchChallenges(): Promise<ResearchChallenge[]> {
  if (isDemoMode()) return demoResearchChallenges;
  const supabase = await createClient();
  const { data } = await supabase.from("research_challenges").select("*, org:organizations(name)").eq("status", "published");
  return (data ?? []).map((c: Record<string, unknown>) => ({ ...c, org_name: (c.org as { name?: string })?.name ?? null })) as ResearchChallenge[];
}

/** Recommend research projects by skill overlap with the user and open roles. */
export function recommendResearch(items: ResearchProject[], skills: string[], userId: string) {
  const s = skills.map((x) => x.toLowerCase());
  return items
    .filter((r) => !r.members.some((m) => m.user_id === userId) && ["proposed", "recruiting", "active"].includes(r.status))
    .map((r) => ({ r, score: r.required_skills.filter((k) => s.some((u) => k.toLowerCase().includes(u) || u.includes(k.toLowerCase()))).length + (r.status === "recruiting" ? 1 : 0) }))
    .sort((a, b) => b.score - a.score)
    .map((x) => x.r);
}
