"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { withUser, zodErrors } from "@/lib/actions";
import { safeUrl, slugify } from "@/lib/utils";
import { RESEARCH_CATEGORIES, REGIONS } from "@/lib/i18n/labels";
import type { ActionResult } from "@/types";

const cats = RESEARCH_CATEGORIES.map((c) => c.key) as [string, ...string[]];
const regions = REGIONS.map((r) => r.code) as [string, ...string[]];
const roles = ["researcher", "data_analyst", "developer", "designer", "writer", "student", "specialist"] as const;
const lines = (s: unknown) => String(s ?? "").split("\n").map((x) => x.trim()).filter(Boolean);

const projectSchema = z.object({
  title: z.string().trim().min(5).max(200),
  category: z.enum(cats),
  region_code: z.enum(regions).or(z.literal("")),
  problem: z.string().trim().min(30, "Muammoni kamida 30 belgida tavsiflang"),
  research_question: z.string().trim().min(10).max(500),
  methodology: z.string().trim().min(20, "Metodologiyani yozing").max(5000),
  expected_outcomes: z.string().max(2000),
  required_skills: z.string().max(400),
  involves_human_participants: z.boolean(),
  consent_plan: z.string().max(3000),
  ethics_ack: z.literal(true, { message: "Mas'uliyatli tadqiqot qoidalariga rozilik kerak" }),
}).refine((d) => !d.involves_human_participants || d.consent_plan.trim().length >= 30, {
  message: "Odamlar ishtirok etsa, rozilik olish rejasini kamida 30 belgida yozing", path: ["consent_plan"],
});

export async function createResearch(_: unknown, fd: FormData): Promise<ActionResult> {
  const p = projectSchema.safeParse({
    ...Object.fromEntries(fd), involves_human_participants: fd.get("involves_human_participants") === "on", ethics_ack: fd.get("ethics_ack") === "on",
    consent_plan: String(fd.get("consent_plan") ?? ""),
  });
  if (!p.success) return { ok: false, error: "Maydonlarni tekshiring", fieldErrors: zodErrors(p.error.issues) };
  const d = p.data;
  const open_roles = fd.getAll("open_roles").filter((r): r is (typeof roles)[number] => roles.includes(r as never));
  const sources = lines(fd.get("data_sources")).slice(0, 15).map((l) => {
    const [label, url, license] = l.split("|").map((x) => x.trim());
    return { label, url: safeUrl(url) ?? undefined, license: license || undefined };
  });
  return withUser(async ({ supabase, userId }) => {
    const slug = slugify(d.title);
    const { data: rp, error } = await supabase.from("research_projects").insert({
      slug, owner_id: userId, title: d.title, category: d.category, region_code: d.region_code || null, problem: d.problem,
      research_question: d.research_question, methodology: d.methodology, expected_outcomes: d.expected_outcomes || null,
      objectives: lines(fd.get("objectives")).slice(0, 10), required_skills: d.required_skills.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 15),
      open_roles, data_sources: sources, involves_human_participants: d.involves_human_participants,
      consent_plan: d.involves_human_participants ? d.consent_plan : null, ethics_ack: true, status: open_roles.length ? "recruiting" : "proposed",
    }).select("id, slug").single();
    if (error || !rp) return { ok: false, error: "Loyihani saqlab bo'lmadi" };
    await supabase.from("research_members").insert({ project_id: rp.id, user_id: userId, role: "lead" });
    await supabase.from("notebook_entries").insert({ project_id: rp.id, author_id: userId, kind: "progress", title: "Loyiha yaratildi", body: d.research_question });
    revalidatePath("/openlab");
    return { ok: true, data: rp.slug, message: "Tadqiqot loyihasi yaratildi" };
  }, { rate: { bucket: "research", max: 5, windowSec: 3600 } });
}

export async function requestJoinResearch(_: unknown, fd: FormData): Promise<ActionResult> {
  const p = z.object({ project_id: z.string().min(1).max(64), role: z.enum(roles), message: z.string().trim().min(10, "Kamida 10 belgi").max(1500) }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { ok: false, error: "Maydonlarni tekshiring", fieldErrors: zodErrors(p.error.issues) };
  return withUser(async ({ supabase, userId }) => {
    const { error } = await supabase.from("research_join_requests").insert({ ...p.data, user_id: userId, direction: "request" });
    if (error) return { ok: false, error: error.code === "23505" ? "So'rov allaqachon yuborilgan" : "So'rov yuborilmadi" };
    const { data: rp } = await supabase.from("research_projects").select("owner_id, title, slug").eq("id", p.data.project_id).single();
    if (rp) await supabase.from("notifications").insert({ user_id: rp.owner_id, type: "team_application", title: `Tadqiqotga so'rov: ${rp.title}`, link: `/openlab/projects/${rp.slug}` });
    return { ok: true, message: "So'rov yuborildi" };
  }, { rate: { bucket: "rjoin", max: 10, windowSec: 3600 } });
}

export async function decideResearchRequest(id: string, accept: boolean): Promise<ActionResult> {
  return withUser(async ({ supabase }) => {
    const { error } = await supabase.rpc("decide_research_request", { req_id: id, accept });
    if (error) return { ok: false, error: error.message.includes("forbidden") ? "Ruxsat yo'q" : "Saqlab bo'lmadi" };
    revalidatePath("/openlab", "layout");
    return { ok: true, message: accept ? "Jamoaga qo'shildi" : "Rad etildi" };
  });
}

export async function addNotebookEntry(_: unknown, fd: FormData): Promise<ActionResult> {
  const p = z.object({
    project_id: z.string().min(1).max(64),
    kind: z.enum(["note", "hypothesis", "methodology", "observation", "experiment", "data_ref", "progress"]),
    title: z.string().trim().min(2).max(200), body: z.string().trim().min(2, "Matn kiriting").max(20000),
  }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { ok: false, error: "Maydonlarni tekshiring", fieldErrors: zodErrors(p.error.issues) };
  return withUser(async ({ supabase, userId }) => {
    const { error } = await supabase.from("notebook_entries").insert({ ...p.data, author_id: userId });
    if (error) return { ok: false, error: "Faqat jamoa a'zolari yozishi mumkin" };
    revalidatePath("/openlab", "layout");
    return { ok: true, message: "Daftarga qo'shildi" };
  }, { rate: { bucket: "notebook", max: 60, windowSec: 3600 } });
}

const MIME: Record<string, string> = { csv: "text/csv", json: "application/json", pdf: "application/pdf", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" };
export async function uploadDataset(_: unknown, fd: FormData): Promise<ActionResult> {
  const p = z.object({
    title: z.string().trim().min(5).max(200), description: z.string().trim().min(30, "Kamida 30 belgi").max(5000),
    category: z.enum(cats), format: z.enum(["csv", "xlsx", "json", "pdf"]),
    source_name: z.string().trim().min(2, "Manba nomi majburiy").max(200), source_url: z.string().trim().max(500),
    license: z.string().trim().min(2, "Litsenziyani ko'rsating").max(120), external_url: z.string().trim().max(500),
    contains_personal_data: z.boolean(), personal_data_authorization: z.string().max(2000),
    rights_ack: z.literal(true, { message: "Ulashish huquqingizni tasdiqlang" }),
  }).safeParse({ ...Object.fromEntries(fd), contains_personal_data: fd.get("contains_personal_data") === "on", rights_ack: fd.get("rights_ack") === "on",
    personal_data_authorization: String(fd.get("personal_data_authorization") ?? "") });
  if (!p.success) return { ok: false, error: "Maydonlarni tekshiring", fieldErrors: zodErrors(p.error.issues) };
  const d = p.data;
  if (d.contains_personal_data && d.personal_data_authorization.trim().length < 30)
    return { ok: false, error: "Shaxsiy ma'lumot uchun ruxsat asosini yozing", fieldErrors: { personal_data_authorization: "Kamida 30 belgi" } };
  const file = fd.get("file") as File | null;
  const ext = d.external_url ? safeUrl(d.external_url) : null;
  if (!ext && (!file || file.size === 0)) return { ok: false, error: "Fayl yuklang yoki tashqi havola kiriting" };
  return withUser(async ({ supabase, userId }) => {
    let file_path: string | null = null;
    if (file && file.size > 0) {
      const name = file.name.toLowerCase();
      if (!name.endsWith("." + d.format) || file.size > 25 * 1024 * 1024) return { ok: false, error: `Fayl .${d.format} formatida va 25 MB gacha bo'lishi kerak` };
      file_path = `${userId}/${Date.now()}-${name.replace(/[^\w.-]/g, "_").slice(-60)}`;
      const { error } = await supabase.storage.from("datasets").upload(file_path, file, { contentType: MIME[d.format] });
      if (error) return { ok: false, error: "Faylni yuklab bo'lmadi" };
    }
    const { error } = await supabase.from("datasets").insert({
      slug: slugify(d.title), title: d.title, description: d.description, category: d.category, format: d.format, file_path, external_url: ext,
      source_name: d.source_name, source_url: safeUrl(d.source_url), license: d.license, contains_personal_data: d.contains_personal_data,
      personal_data_authorization: d.contains_personal_data ? d.personal_data_authorization : null, uploaded_by: userId, status: "pending",
    });
    if (error) return { ok: false, error: "Saqlab bo'lmadi" };
    return { ok: true, message: "Dataset yuborildi. Moderator manba va litsenziyani tekshirgach e'lon qilinadi." };
  }, { rate: { bucket: "dataset", max: 10, windowSec: 3600 } });
}

export async function createPublication(_: unknown, fd: FormData): Promise<ActionResult> {
  const p = z.object({
    title: z.string().trim().min(5).max(250), kind: z.enum(["report", "poster", "data_analysis", "documentation", "summary"]),
    abstract: z.string().trim().min(50, "Annotatsiya kamida 50 belgi").max(3000), keywords: z.string().max(300),
    methodology: z.string().trim().min(20).max(8000), results: z.string().trim().min(20).max(15000),
    references_list: z.string().max(10000), project_id: z.string().max(64), request_review: z.boolean(),
    no_private_data: z.literal(true, { message: "Shaxsiy ma'lumot yo'qligini tasdiqlang" }),
  }).safeParse({ ...Object.fromEntries(fd), request_review: fd.get("request_review") === "on", no_private_data: fd.get("no_private_data") === "on" });
  if (!p.success) return { ok: false, error: "Maydonlarni tekshiring", fieldErrors: zodErrors(p.error.issues) };
  const d = p.data;
  return withUser(async ({ supabase, userId }) => {
    const { data: pub, error } = await supabase.from("publications").insert({
      slug: slugify(d.title), title: d.title, kind: d.kind, abstract: d.abstract, methodology: d.methodology, results: d.results,
      keywords: d.keywords.split(",").map((k) => k.trim()).filter(Boolean).slice(0, 10), references_list: lines(d.references_list).slice(0, 60),
      project_id: d.project_id || null, review: d.request_review ? "mentor_review_requested" : "unreviewed",
    }).select("id, slug").single();
    if (error || !pub) return { ok: false, error: "Nashr qilib bo'lmadi" };
    await supabase.from("publication_authors").insert({ publication_id: pub.id, user_id: userId, position: 1 });
    revalidatePath("/openlab/publications");
    return { ok: true, data: pub.slug, message: d.request_review ? "Nashr qilindi. Mentor ko'rigi so'raldi." : "Nashr qilindi (ko'rilmagan sifatida belgilangan)." };
  }, { rate: { bucket: "pub", max: 5, windowSec: 3600 } });
}

export async function requestMentorship(_: unknown, fd: FormData): Promise<ActionResult> {
  const p = z.object({ mentor_id: z.string().min(1).max(64), kind: z.enum(["guidance", "feedback", "publication_review", "session"]),
    message: z.string().trim().min(20, "Kamida 20 belgi").max(2000), project_id: z.string().max(64) }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { ok: false, error: "Maydonlarni tekshiring", fieldErrors: zodErrors(p.error.issues) };
  return withUser(async ({ supabase, userId }) => {
    if (p.data.mentor_id === userId) return { ok: false, error: "O'zingizga so'rov yubora olmaysiz" };
    const { error } = await supabase.from("mentorship_requests").insert({ ...p.data, project_id: p.data.project_id || null, mentee_id: userId });
    if (error) return { ok: false, error: "So'rov yuborilmadi" };
    await supabase.from("notifications").insert({ user_id: p.data.mentor_id, type: "system", title: "Yangi mentorlik so'rovi", link: "/openlab/mentors" });
    return { ok: true, message: "So'rov mentorga yuborildi" };
  }, { rate: { bucket: "mentor-req", max: 5, windowSec: 3600 } });
}

export async function becomeMentor(_: unknown, fd: FormData): Promise<ActionResult> {
  const p = z.object({ title: z.string().trim().min(3).max(120), affiliation: z.string().max(160), expertise: z.string().min(2).max(300),
    bio: z.string().trim().min(30, "Kamida 30 belgi").max(2000), credentials_url: z.string().max(500) }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { ok: false, error: "Maydonlarni tekshiring", fieldErrors: zodErrors(p.error.issues) };
  return withUser(async ({ supabase, userId }) => {
    const { error } = await supabase.from("mentor_profiles").upsert({ user_id: userId, title: p.data.title, affiliation: p.data.affiliation || null,
      expertise: p.data.expertise.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 10), bio: p.data.bio, credentials_url: safeUrl(p.data.credentials_url) });
    if (error) return { ok: false, error: "Saqlab bo'lmadi" };
    return { ok: true, message: "Mentor profili yaratildi. Moderator tekshirgach “Tasdiqlangan” belgisi qo'yiladi." };
  });
}

export async function joinResearchChallenge(challengeId: string): Promise<ActionResult> {
  return withUser(async ({ supabase, userId }) => {
    const { error } = await supabase.from("research_challenge_entries").insert({ challenge_id: challengeId, user_id: userId });
    if (error) return { ok: false, error: error.code === "23505" ? "Siz allaqachon qatnashyapsiz" : "Qo'shilib bo'lmadi" };
    return { ok: true, message: "Tanlovga qo'shildingiz" };
  });
}

/** OPENLAB → PROOFIT: research project becomes portfolio evidence. */
export async function addResearchToPortfolio(projectId: string): Promise<ActionResult> {
  return withUser(async ({ supabase, userId }) => {
    const { data: m } = await supabase.from("research_members").select("role").eq("project_id", projectId).eq("user_id", userId).maybeSingle();
    if (!m) return { ok: false, error: "Faqat jamoa a'zolari qo'sha oladi" };
    const { data: rp } = await supabase.from("research_projects").select("title, research_question, slug").eq("id", projectId).single();
    const { error } = await supabase.from("portfolio_projects").insert({ user_id: userId, research_project_id: projectId, title: rp?.title ?? "Tadqiqot",
      description: rp?.research_question, evidence_url: `/openlab/projects/${rp?.slug}`, skills: [] });
    if (error) return { ok: false, error: "Qo'shib bo'lmadi" };
    return { ok: true, message: "Portfolioga qo'shildi" };
  });
}
