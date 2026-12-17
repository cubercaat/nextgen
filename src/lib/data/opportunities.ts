import "server-only";
import { isDemoMode } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { demoOpportunities } from "@/lib/demo/data";
import { daysUntil } from "@/lib/utils";
import type { Opportunity, OpportunityType, Profile, TrackedApplication } from "@/types";

export interface OppFilters {
  q?: string;
  type?: OpportunityType | "";
  city?: string;
  online?: "1" | "";
  level?: string;
  sort?: "relevant" | "newest" | "deadline" | "popular";
  includeExpired?: boolean;
}

const norm = (s: string) => s.toLowerCase().replace(/[ʻʼ'`’]/g, "");

export async function listOpportunities(f: OppFilters = {}, viewer?: Profile): Promise<Opportunity[]> {
  let items: Opportunity[];
  if (isDemoMode()) {
    items = [...demoOpportunities];
  } else {
    const supabase = await createClient();
    let q = supabase.from("opportunities").select("*").eq("status", "published").limit(200);
    if (f.type) q = q.eq("type", f.type);
    if (f.online === "1") q = q.eq("is_online", true);
    if (f.city) q = q.ilike("city", f.city);
    if (f.q) q = q.textSearch("search", f.q.split(/\s+/).filter(Boolean).join(" & "), { config: "simple" });
    const { data, error } = await q;
    if (error) throw new Error(error.message);
    items = (data ?? []) as Opportunity[];
  }

  // Filters applied uniformly (demo + post-filter in real mode)
  if (f.q && isDemoMode()) {
    const q = norm(f.q);
    items = items.filter((o) => norm(`${o.title} ${o.organization_name} ${o.summary} ${o.tags.join(" ")}`).includes(q));
  }
  if (f.type && isDemoMode()) items = items.filter((o) => o.type === f.type);
  if (f.online === "1" && isDemoMode()) items = items.filter((o) => o.is_online);
  if (f.city && isDemoMode()) items = items.filter((o) => norm(o.city ?? "") === norm(f.city!));
  if (f.level) items = items.filter((o) => o.education_levels.length === 0 || o.education_levels.includes(f.level as never));
  if (!f.includeExpired) items = items.filter((o) => { const d = daysUntil(o.deadline); return d === null || d >= 0; });

  switch (f.sort) {
    case "newest": items.sort((a, b) => b.published_at.localeCompare(a.published_at)); break;
    case "deadline": items.sort((a, b) => (a.deadline ?? "9999").localeCompare(b.deadline ?? "9999")); break;
    case "popular": items.sort((a, b) => b.bookmark_count - a.bookmark_count); break;
    default:
      if (viewer) items.sort((a, b) => scoreOpportunity(b, viewer).score - scoreOpportunity(a, viewer).score);
  }
  return items;
}

export async function getOpportunity(slug: string): Promise<Opportunity | null> {
  if (isDemoMode()) return demoOpportunities.find((o) => o.slug === slug) ?? null;
  const supabase = await createClient();
  const { data } = await supabase.from("opportunities").select("*").eq("slug", slug).maybeSingle();
  return (data as Opportunity) ?? null;
}

/** Transparent rule-based matching — returns score 0–100 plus human-readable reasons. */
export function scoreOpportunity(o: Opportunity, p: Profile): { score: number; reasons: string[] } {
  let score = 0;
  const reasons: string[] = [];
  const skills = p.skills.map((s) => norm(s.skill));
  const skillHits = o.skills.filter((s) => skills.some((u) => norm(s).includes(u) || u.includes(norm(s))));
  if (skillHits.length) { score += Math.min(40, skillHits.length * 15); reasons.push(`Ko'nikma: ${skillHits.slice(0, 2).join(", ")}`); }
  if (p.education_level && o.education_levels.includes(p.education_level)) { score += 20; reasons.push("Ta'lim darajangizga mos"); }
  else if (o.education_levels.length === 0) score += 8;
  if (o.is_online || (p.city && o.city && norm(o.city) === norm(p.city))) { score += 15; reasons.push(o.is_online ? "Onlayn" : "Shahringizda"); }
  const goalText = norm(p.goals.map((g) => g.goal_key + " " + g.title).join(" "));
  if ((goalText.includes("scholar") || goalText.includes("abroad")) && ["scholarship", "exchange", "grant_international"].includes(o.type)) { score += 15; reasons.push("Maqsadingizga mos"); }
  if (goalText.includes("business") && ["accelerator", "incubator", "startup_program"].includes(o.type)) { score += 15; reasons.push("Maqsadingizga mos"); }
  if (goalText.includes("internship") && ["internship", "job"].includes(o.type)) { score += 15; reasons.push("Maqsadingizga mos"); }
  if (o.languages.length === 0 || o.languages.some((l) => p.languages.includes(l))) score += 5;
  const d = daysUntil(o.deadline);
  if (d !== null && d >= 0 && d <= 14) score += 5;
  return { score: Math.min(100, score), reasons };
}

export async function getUserOpportunityState(userId: string): Promise<{ bookmarks: Set<string>; tracked: TrackedApplication[] }> {
  if (isDemoMode()) {
    return {
      bookmarks: new Set(["o1", "o2", "o7"]),
      tracked: [
        { opportunity_id: "o1", status: "preparing", notes: "Motivatsion xat qoralamasi tayyor", updated_at: new Date().toISOString() },
        { opportunity_id: "o2", status: "applied", notes: null, updated_at: new Date().toISOString() },
        { opportunity_id: "o7", status: "planning", notes: null, updated_at: new Date().toISOString() },
      ],
    };
  }
  const supabase = await createClient();
  const [{ data: b }, { data: a }] = await Promise.all([
    supabase.from("opportunity_bookmarks").select("opportunity_id").eq("user_id", userId),
    supabase.from("opportunity_applications").select("opportunity_id,status,notes,updated_at").eq("user_id", userId),
  ]);
  return { bookmarks: new Set((b ?? []).map((x) => x.opportunity_id)), tracked: (a ?? []) as TrackedApplication[] };
}

export async function getOpportunitiesByIds(ids: string[]): Promise<Opportunity[]> {
  if (!ids.length) return [];
  if (isDemoMode()) return demoOpportunities.filter((o) => ids.includes(o.id));
  const supabase = await createClient();
  const { data } = await supabase.from("opportunities").select("*").in("id", ids);
  return (data ?? []) as Opportunity[];
}
