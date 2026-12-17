import "server-only";
import { isDemoMode } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { demoChallenges, demoMentors } from "@/lib/demo/data";
import { shape } from "./admin-shape";

const ago = (d: number) => new Date(Date.now() - d * 864e5).toISOString();

export async function adminOverview() {
  if (isDemoMode()) return {
    users: 1284, active7d: 412, opportunities: 9, pendingOpps: 2, projects: 2, pendingReviews: 1, openReports: 2, research: 5,
    growth: Array.from({ length: 8 }, (_, i) => ({ w: `${i + 1}-h`, users: [120, 180, 260, 390, 520, 740, 980, 1284][i] })),
    modules: [{ m: "Opportunities", v: 46 }, { m: "PROOFIT", v: 21 }, { m: "FUTUREMAP", v: 15 }, { m: "IDEA FACTORY", v: 10 }, { m: "OPENLAB", v: 8 }],
  };
  const supabase = await createClient();
  const head = { count: "exact" as const, head: true };
  const weekAgo = ago(7);
  const res = await Promise.all([
    supabase.from("profiles").select("*", head),
    supabase.from("profiles").select("*", head).gte("last_seen_at", weekAgo),
    supabase.from("opportunities").select("*", head),
    supabase.from("opportunities").select("*", head).eq("status", "pending"),
    supabase.from("projects").select("*", head),
    supabase.from("challenge_submissions").select("*", head).in("status", ["submitted", "under_review"]),
    supabase.from("reports").select("*", head).eq("status", "open"),
    supabase.from("research_projects").select("*", head),
    supabase.from("opportunity_bookmarks").select("*", head),
    supabase.from("challenge_submissions").select("*", head),
    supabase.from("roadmap_tasks").select("*", head).not("completed_at", "is", null),
    supabase.from("ideas").select("*", head),
  ]);
  const [users, active7d, opportunities, pendingOpps, projects, pendingReviews, openReports, research, bm, sb, rp, id] = res.map((r) => r.count ?? 0);
  const { data: created } = await supabase.from("profiles").select("created_at").gte("created_at", ago(56));
  const growth = Array.from({ length: 8 }, (_, i) => {
    const end = Date.now() - (7 - i) * 7 * 864e5;
    return { w: `${i + 1}-h`, users: users - (created ?? []).filter((p) => new Date(p.created_at).getTime() > end).length };
  });
  return { users, active7d, opportunities, pendingOpps, projects, pendingReviews, openReports, research, growth,
    modules: [{ m: "Opportunities", v: bm }, { m: "PROOFIT", v: sb }, { m: "FUTUREMAP", v: rp }, { m: "IDEA FACTORY", v: id }, { m: "OPENLAB", v: research }] };
}

export async function adminQueues(): Promise<typeof shape> {
  if (isDemoMode()) return {
    opps: [
      { id: "pq1", title: "IT Park yozgi maktabi (foydalanuvchi yubordi)", organization_name: "—", official_url: "https://example.org", created_at: ago(1), status: "pending" },
      { id: "pq2", title: "Robototexnika tanlovi", organization_name: "Namuna markazi", official_url: null, created_at: ago(2), status: "pending" },
    ],
    reports: [
      { id: "rp1", target_type: "post", target_id: "cp9", reason: "spam", details: "Kurs reklamasi", created_at: ago(0.3) },
      { id: "rp2", target_type: "idea", target_id: "i9", reason: "fraud", details: "Oldindan pul so'rayapti", created_at: ago(1) },
    ],
    submissions: [{ id: "sub2", challenge: demoChallenges[3], user_name: "Sardor Demo", explanation: "Mavsumiylik va top-3 mahsulot bo'yicha tahlil.", links: [{ kind: "document", url: "https://example.org/report.pdf" }], created_at: ago(2) }],
    datasets: [{ id: "dq1", title: "Talabalar so'rovnomasi natijalari", source_name: "Shaxsiy so'rovnoma", license: "CC BY 4.0", contains_personal_data: true, created_at: ago(1) }],
    mentors: demoMentors.filter((m) => !m.verified).map((m) => ({ user_id: m.user_id, full_name: m.full_name, title: m.title, credentials_url: null })),
    orgs: [{ id: "og1", name: "Namuna Universiteti", type: "university", website: "https://example.edu", created_at: ago(4) }],
    users: [
      { id: "u2", full_name: "Malika (demo)", role: "user", status: "active", created_at: ago(30) },
      { id: "u3", full_name: "Jasur (demo)", role: "mentor", status: "active", created_at: ago(40) },
      { id: "u9", full_name: "Spam akkaunt (demo)", role: "user", status: "suspended", created_at: ago(2) },
    ],
  };
  const supabase = await createClient();
  const [o, r, s, d, m, g, u] = await Promise.all([
    supabase.from("opportunities").select("id,title,organization_name,official_url,created_at,status").eq("status", "pending").order("created_at").limit(50),
    supabase.from("reports").select("id,target_type,target_id,reason,details,created_at").eq("status", "open").order("created_at").limit(50),
    supabase.from("challenge_submissions").select("id, explanation, links, created_at, challenge:challenges(*), user:public_profiles!challenge_submissions_user_id_fkey(full_name)").in("status", ["submitted", "under_review"]).order("created_at").limit(30),
    supabase.from("datasets").select("id,title,source_name,license,contains_personal_data,created_at").eq("status", "pending").limit(30),
    supabase.from("mentor_profiles").select("user_id, title, credentials_url, profile:public_profiles(full_name)").eq("verified", false).limit(30),
    supabase.from("organizations").select("id,name,type,website,created_at").eq("verified", false).limit(30),
    supabase.from("profiles").select("id,full_name,role,status,created_at").order("created_at", { ascending: false }).limit(50),
  ]);
  return {
    opps: o.data ?? [], reports: r.data ?? [], datasets: d.data ?? [], orgs: g.data ?? [], users: u.data ?? [],
    submissions: (s.data ?? []).map((x: Record<string, unknown>) => ({ ...x, challenge: x.challenge, user_name: (x.user as { full_name?: string })?.full_name ?? "—" })),
    mentors: (m.data ?? []).map((x: Record<string, unknown>) => ({ ...x, full_name: (x.profile as { full_name?: string })?.full_name ?? "—" })),
  } as unknown as typeof shape;
}
