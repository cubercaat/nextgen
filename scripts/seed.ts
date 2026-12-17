/**
 * Development seed. Creates DEV-ONLY demo accounts and clearly-labelled demo content.
 *   DEMO_PASSWORD='choose-a-strong-one' npm run db:seed
 * Never run against production: it refuses unless SEED_ALLOW_PROD=1 is set explicitly.
 */
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import {
  demoChallenges, demoDatasets, demoIdeas, demoMentors, demoNotebook, demoOpportunities, demoProjects, demoPublications,
  demoResearch, demoResearchChallenges,
} from "../src/lib/demo/data";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY, password = process.env.DEMO_PASSWORD;
if (!url || !key) throw new Error("NEXT_PUBLIC_SUPABASE_URL va SUPABASE_SERVICE_ROLE_KEY kerak");
if (!password || password.length < 10) throw new Error("DEMO_PASSWORD (kamida 10 belgi) kerak — parol kodda saqlanmaydi");
if (process.env.NODE_ENV === "production" && process.env.SEED_ALLOW_PROD !== "1") throw new Error("Production'da seed taqiqlangan");

const db = createClient(url, key, { auth: { persistSession: false } });
const ids = new Map<string, string>();
const uid = (k: string) => { if (!ids.has(k)) ids.set(k, randomUUID()); return ids.get(k)!; };
const must = <T,>(r: { data: T; error: { message: string } | null }, what: string) => { if (r.error) throw new Error(`${what}: ${r.error.message}`); return r.data; };

const PEOPLE: [string, string, string, string][] = [
  ["00000000-0000-4000-8000-000000000001", "demo.admin@nextgen.local", "Sardor Demo", "admin"],
  ["u2", "malika.demo@nextgen.local", "Malika (demo)", "user"], ["u3", "jasur.demo@nextgen.local", "Jasur (demo)", "user"],
  ["u4", "nodira.demo@nextgen.local", "Nodira (demo)", "user"], ["u5", "kamola.demo@nextgen.local", "Kamola (demo)", "user"],
  ["u6", "bekzod.demo@nextgen.local", "Bekzod (demo)", "user"], ["u7", "shahzod.demo@nextgen.local", "Shahzod (demo)", "user"],
  ["u8", "aziza.demo@nextgen.local", "Aziza (demo)", "user"], ["m1", "rano.mentor@nextgen.local", "Dr. Ra'no (demo)", "mentor"],
  ["m2", "timur.mentor@nextgen.local", "Timur (demo)", "mentor"], ["m3", "gulnoza.mentor@nextgen.local", "Gulnoza (demo)", "user"],
];

async function main() {
  for (const [demoId, email, name, role] of PEOPLE) {
    const { data, error } = await db.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { full_name: name } });
    let id = data.user?.id;
    if (error) { // already exists → look up
      const list = await db.auth.admin.listUsers({ perPage: 1000 });
      id = list.data.users.find((u) => u.email === email)?.id;
      if (!id) throw error;
    }
    ids.set(demoId, id!);
    must(await db.from("profiles").update({ full_name: name, role, onboarded: true, city: "Toshkent", education_level: "bachelor",
      experience_level: "intermediate", interests: ["technology", "science"], languages: ["uz", "ru"] }).eq("id", id!), "profile");
  }
  const me = ids.get("00000000-0000-4000-8000-000000000001")!;
  for (const s of ["JavaScript", "React", "Python", "UI/UX"]) await db.from("user_skills").upsert({ user_id: me, skill: s, level: "intermediate" }, { onConflict: "user_id,skill" });

  for (const o of demoOpportunities) {
    const { id, bookmark_count, published_at, status, ...rest } = o; void bookmark_count; void status;
    must(await db.from("opportunities").upsert({ ...rest, id: uid(id), verification: "demo", status: "published", published_at,
      tags: [...o.tags, "demo"] }, { onConflict: "slug" }), "opportunity " + o.slug);
  }
  for (const c of demoChallenges) {
    const { id, ...rest } = c;
    must(await db.from("challenges").upsert({ ...rest, id: uid(id), is_demo: true, status: "published" }, { onConflict: "slug" }), "challenge");
  }
  for (const i of demoIdeas) {
    must(await db.from("ideas").upsert({ id: uid(i.id), author_id: ids.get(i.author.id) ?? me, title: i.title, problem: i.problem, solution: i.solution,
      audience: i.audience, category: i.category, required_skills: i.required_skills, stage: i.stage, team_roles: i.team_roles, is_demo: true }), "idea");
  }
  for (const p of demoProjects) {
    must(await db.from("projects").upsert({ id: uid(p.id), idea_id: p.idea_id ? uid(p.idea_id) : null, owner_id: ids.get(p.owner_id)!, name: p.name,
      summary: p.summary, stage: p.stage, progress: p.progress, milestones: p.milestones, resources: p.resources, is_demo: true }), "project");
    for (const m of p.members) await db.from("project_members").upsert({ project_id: uid(p.id), user_id: ids.get(m.user_id)!, role: m.role, title: m.title });
    for (const [n, t] of p.tasks.entries()) await db.from("project_tasks").upsert({ id: uid(t.id), project_id: uid(p.id), title: t.title, status: t.status, due_on: t.due_on, position: n });
  }
  for (const r of demoResearch) {
    const { id, owner_id, owner_name, members, created_at, ...rest } = r; void owner_name; void created_at;
    must(await db.from("research_projects").upsert({ ...rest, id: uid(id), owner_id: ids.get(owner_id)!, ethics_ack: true }, { onConflict: "slug" }), "research");
    for (const m of members) await db.from("research_members").upsert({ project_id: uid(id), user_id: ids.get(m.user_id)!, role: m.role });
    for (const e of demoNotebook[id] ?? []) {
      const author = PEOPLE.find((p) => p[2] === e.author_name)?.[0];
      await db.from("notebook_entries").insert({ project_id: uid(id), author_id: ids.get(author ?? "u5")!, kind: e.kind, title: e.title, body: e.body });
    }
  }
  for (const d of demoDatasets) {
    let file_path: string | null = null;
    if (d.sample_csv) {
      file_path = `${me}/demo-${d.slug}.csv`;
      await db.storage.from("datasets").upload(file_path, new Blob([d.sample_csv], { type: "text/csv" }), { upsert: true, contentType: "text/csv" });
    }
    must(await db.from("datasets").upsert({ id: uid(d.id), slug: d.slug, title: d.title, description: d.description, category: d.category, format: d.format,
      file_path, external_url: d.external_url, source_name: d.source_name, source_url: d.source_url, license: d.license, is_official: false,
      row_count: d.row_count, columns: d.columns, uploaded_by: me, status: "published", is_demo: d.is_demo }, { onConflict: "slug" }), "dataset");
  }
  for (const m of demoMentors) {
    must(await db.from("mentor_profiles").upsert({ user_id: ids.get(m.user_id)!, title: m.title, affiliation: m.affiliation, expertise: m.expertise,
      bio: m.bio, verified: m.verified, verified_at: m.verified ? new Date().toISOString() : null, is_demo: true }), "mentor");
  }
  for (const p of demoPublications) {
    const author = PEOPLE.find((x) => x[2] === p.authors[0])?.[0] ?? "u7";
    must(await db.from("publications").upsert({ id: uid(p.id), slug: p.slug, project_id: p.project_id ? uid(p.project_id) : null, kind: p.kind, title: p.title,
      abstract: p.abstract, keywords: p.keywords, methodology: p.methodology, results: p.results, references_list: p.references_list, review: p.review,
      reviewer_id: p.review === "mentor_reviewed" ? ids.get("m1") : null, is_demo: true, status: "published" }, { onConflict: "slug" }), "publication");
    await db.from("publication_authors").upsert({ publication_id: uid(p.id), user_id: ids.get(author)!, position: 1 });
  }
  for (const c of demoResearchChallenges) {
    must(await db.from("research_challenges").upsert({ id: uid(c.id), slug: c.slug, title: c.title, category: c.category, brief: c.brief,
      deliverables: c.deliverables, team_allowed: c.team_allowed, max_team_size: c.max_team_size, deadline: c.deadline, status: "published", is_demo: true, created_by: me }, { onConflict: "slug" }), "rchallenge");
  }
  console.log(`✓ Seed tayyor. Demo admin: demo.admin@nextgen.local (parol: DEMO_PASSWORD qiymati). Barcha kontent "demo" deb belgilangan.`);
}
main().catch((e) => { console.error(e); process.exit(1); });
