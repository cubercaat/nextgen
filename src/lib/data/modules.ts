import "server-only";
import { isDemoMode } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import {
  DEMO_USER_ID, demoActivity, demoChallenges, demoIdeas, demoNotifications, demoProjects,
} from "@/lib/demo/data";
import { generateRoadmap } from "./roadmap-templates";
import type { Challenge, Idea, Notification, Project, Roadmap, Submission } from "@/types";

/* ── PROOFIT ─────────────────────────────── */
export async function listChallenges(f: { category?: string; difficulty?: string; q?: string } = {}): Promise<Challenge[]> {
  let items: Challenge[];
  if (isDemoMode()) items = demoChallenges;
  else {
    const supabase = await createClient();
    const { data } = await supabase.from("challenges").select("*").eq("status", "published").order("created_at", { ascending: false });
    items = (data ?? []) as Challenge[];
  }
  if (f.category) items = items.filter((c) => c.skill_category === f.category);
  if (f.difficulty) items = items.filter((c) => c.difficulty === f.difficulty);
  if (f.q) { const q = f.q.toLowerCase(); items = items.filter((c) => (c.title + c.summary).toLowerCase().includes(q)); }
  return items;
}

export async function getChallenge(slug: string): Promise<Challenge | null> {
  if (isDemoMode()) return demoChallenges.find((c) => c.slug === slug) ?? null;
  const supabase = await createClient();
  const { data } = await supabase.from("challenges").select("*").eq("slug", slug).maybeSingle();
  return (data as Challenge) ?? null;
}

const demoSubs: Submission[] = [
  { id: "sub1", challenge_id: "c1", user_id: DEMO_USER_ID, explanation: "Landing sahifa Grid va Flexbox bilan, Lighthouse 96.",
    links: [{ kind: "github", url: "https://github.com/example/landing" }], status: "evaluated",
    scores: { layout: 5, code: 4, a11y: 4, detail: 4 }, total_score: 86.0,
    feedback: "Juda toza layout. Fokus holatlarini kuchaytiring.", evaluation_source: "mentor", created_at: new Date(Date.now() - 9 * 864e5).toISOString() },
  { id: "sub2", challenge_id: "c4", user_id: DEMO_USER_ID, explanation: "Mavsumiylik va top-3 mahsulot bo'yicha tahlil.",
    links: [], status: "under_review", scores: null, total_score: null, feedback: null, evaluation_source: null,
    created_at: new Date(Date.now() - 2 * 864e5).toISOString() },
];

export async function mySubmissions(userId: string): Promise<Submission[]> {
  if (isDemoMode()) return demoSubs;
  const supabase = await createClient();
  const { data } = await supabase.from("challenge_submissions").select("*").eq("user_id", userId).order("created_at", { ascending: false });
  return (data ?? []) as Submission[];
}

/** weighted score from 0–5 per criterion → 0–100 */
export function weightedScore(c: Challenge, scores: Record<string, number>) {
  const total = c.evaluation_criteria.reduce((n, k) => n + k.weight, 0) || 1;
  return Math.round((c.evaluation_criteria.reduce((n, k) => n + ((scores[k.key] ?? 0) / 5) * k.weight, 0) / total) * 1000) / 10;
}

/* ── FUTUREMAP ───────────────────────────── */
export async function getActiveRoadmap(userId: string): Promise<Roadmap | null> {
  if (isDemoMode()) {
    const r = generateRoadmap("software_engineer", "beginner");
    const done = ["s0t0", "s0t1", "s0t2", "s1t0"];
    r.stages.forEach((s) => s.tasks.forEach((t) => { if (done.includes(t.id)) t.completed_at = new Date().toISOString(); }));
    return { id: "demo-roadmap", ...r };
  }
  const supabase = await createClient();
  const { data: rm } = await supabase.from("roadmaps").select("*").eq("user_id", userId).eq("is_active", true)
    .order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (!rm) return null;
  const { data: stages } = await supabase.from("roadmap_stages")
    .select("id,position,title,description,skills,estimated_weeks, tasks:roadmap_tasks(id,title,kind,resource_url,completed_at,position)")
    .eq("roadmap_id", rm.id).order("position");
  return {
    ...rm,
    stages: (stages ?? []).map((s) => ({ ...s, tasks: [...(s.tasks ?? [])].sort((a, b) => a.position - b.position) })),
  } as Roadmap;
}

export function roadmapProgress(r: Roadmap | null) {
  if (!r) return { pct: 0, done: 0, total: 0, currentStage: null as Roadmap["stages"][number] | null };
  const tasks = r.stages.flatMap((s) => s.tasks);
  const done = tasks.filter((t) => t.completed_at).length;
  const currentStage = r.stages.find((s) => s.tasks.some((t) => !t.completed_at)) ?? null;
  return { pct: tasks.length ? Math.round((done / tasks.length) * 100) : 0, done, total: tasks.length, currentStage };
}

/* ── IDEA FACTORY ────────────────────────── */
export async function listIdeas(f: { category?: string; stage?: string; q?: string; sort?: string } = {}, userId?: string): Promise<Idea[]> {
  let items: Idea[];
  if (isDemoMode()) items = demoIdeas.map((i) => ({ ...i, has_voted: i.id === "i2" }));
  else {
    const supabase = await createClient();
    const { data } = await supabase.from("ideas")
      .select("*, author:public_profiles!ideas_author_id_fkey(id,full_name,avatar_url), project:projects(id)")
      .eq("status", "published").order("created_at", { ascending: false }).limit(100);
    let voted = new Set<string>();
    if (userId) {
      const { data: v } = await supabase.from("reactions").select("target_id").eq("user_id", userId).eq("target_type", "idea");
      voted = new Set((v ?? []).map((x) => x.target_id));
    }
    items = (data ?? []).map((i) => ({
      ...i, author: i.author ?? { id: i.author_id, full_name: "—", avatar_url: null },
      project_id: Array.isArray(i.project) ? i.project[0]?.id ?? null : i.project?.id ?? null, has_voted: voted.has(i.id),
    })) as Idea[];
  }
  if (f.category) items = items.filter((i) => i.category === f.category);
  if (f.stage) items = items.filter((i) => i.stage === f.stage);
  if (f.q) { const q = f.q.toLowerCase(); items = items.filter((i) => (i.title + i.problem + i.solution).toLowerCase().includes(q)); }
  if (f.sort === "top") items = [...items].sort((a, b) => b.vote_count - a.vote_count);
  return items;
}

export async function getIdea(id: string, userId?: string) {
  const all = await listIdeas({}, userId);
  const idea = all.find((i) => i.id === id) ?? null;
  if (!idea) return null;
  const project = idea.project_id ? await getProject(idea.project_id) : null;
  return { idea, project };
}

export async function getProject(id: string): Promise<Project | null> {
  if (isDemoMode()) return demoProjects.find((p) => p.id === id) ?? null;
  const supabase = await createClient();
  const { data: p } = await supabase.from("projects").select("*").eq("id", id).maybeSingle();
  if (!p) return null;
  const [{ data: members }, { data: tasks }] = await Promise.all([
    supabase.from("project_members").select("user_id, role, title, profile:public_profiles(full_name)").eq("project_id", id),
    supabase.from("project_tasks").select("id,title,status,due_on, assignee:public_profiles(full_name)").eq("project_id", id).order("position"),
  ]);
  return {
    ...p,
    members: (members ?? []).map((m: Record<string, unknown>) => ({
      user_id: m.user_id as string, role: m.role as string, title: m.title as string | null,
      full_name: (m.profile as { full_name?: string } | null)?.full_name ?? "—",
    })),
    tasks: (tasks ?? []).map((t: Record<string, unknown>) => ({
      id: t.id as string, title: t.title as string, status: t.status as "todo", due_on: t.due_on as string | null,
      assignee: (t.assignee as { full_name?: string } | null)?.full_name ?? null,
    })),
  } as Project;
}

export async function myProjects(userId: string): Promise<Project[]> {
  if (isDemoMode()) return demoProjects.filter((p) => p.members.some((m) => m.user_id === userId));
  const supabase = await createClient();
  const { data } = await supabase.from("project_members").select("project_id").eq("user_id", userId);
  const ps = await Promise.all((data ?? []).map((d) => getProject(d.project_id)));
  return ps.filter(Boolean) as Project[];
}

export async function projectApplications(projectId: string) {
  if (isDemoMode()) return [
    { id: "pa1", user_name: "Otabek (demo)", role_title: "Backend Developer", message: "Node.js va PostgreSQL bilan 1 yillik tajribam bor.", status: "pending", created_at: new Date().toISOString() },
  ];
  const supabase = await createClient();
  const { data } = await supabase.from("project_applications")
    .select("id, role_title, message, status, created_at, applicant:public_profiles!project_applications_user_id_fkey(full_name)")
    .eq("project_id", projectId).order("created_at", { ascending: false });
  return (data ?? []).map((a: Record<string, unknown>) => ({ ...a, user_name: (a.applicant as { full_name?: string })?.full_name ?? "—" })) as {
    id: string; user_name: string; role_title: string; message: string; status: string; created_at: string }[];
}

/* ── NOTIFICATIONS & ACTIVITY ────────────── */
export async function listNotifications(userId: string): Promise<Notification[]> {
  if (isDemoMode()) return demoNotifications;
  const supabase = await createClient();
  const { data } = await supabase.from("notifications").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(100);
  return (data ?? []) as Notification[];
}

export async function weeklyActivity(userId: string) {
  if (isDemoMode()) return demoActivity;
  const supabase = await createClient();
  const since = new Date(Date.now() - 6 * 864e5); since.setHours(0, 0, 0, 0);
  const iso = since.toISOString();
  const [a, b, c, d] = await Promise.all([
    supabase.from("opportunity_bookmarks").select("created_at").eq("user_id", userId).gte("created_at", iso),
    supabase.from("challenge_submissions").select("created_at").eq("user_id", userId).gte("created_at", iso),
    supabase.from("roadmap_tasks").select("completed_at, stage:roadmap_stages!inner(roadmap:roadmaps!inner(user_id))")
      .eq("stage.roadmap.user_id", userId).gte("completed_at", iso),
    supabase.from("opportunity_applications").select("status_changed_at").eq("user_id", userId).gte("status_changed_at", iso),
  ]);
  const stamps = [
    ...(a.data ?? []).map((x) => x.created_at), ...(b.data ?? []).map((x) => x.created_at),
    ...(c.data ?? []).map((x: { completed_at: string }) => x.completed_at), ...(d.data ?? []).map((x) => x.status_changed_at),
  ];
  const names = ["Ya", "Du", "Se", "Ch", "Pa", "Ju", "Sh"];
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date(since.getTime() + i * 864e5);
    const key = day.toISOString().slice(0, 10);
    return { day: names[day.getDay()], value: stamps.filter((s) => s?.slice(0, 10) === key).length };
  });
}
