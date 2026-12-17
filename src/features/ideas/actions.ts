"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { withUser, zodErrors } from "@/lib/actions";
import { IDEA_CATEGORIES, TEAM_ROLES } from "@/lib/i18n/labels";
import type { ActionResult } from "@/types";

const stages = ["idea", "research", "validation", "prototype", "mvp", "development", "launched"] as const;
const ideaSchema = z.object({
  title: z.string().trim().min(3).max(120),
  problem: z.string().trim().min(20, "Muammoni kamida 20 belgida yozing").max(3000),
  solution: z.string().trim().min(20, "Yechimni kamida 20 belgida yozing").max(3000),
  audience: z.string().trim().min(3).max(200),
  category: z.enum(IDEA_CATEGORIES as [string, ...string[]]),
  description: z.string().max(6000).optional(),
  stage: z.enum(stages),
  required_skills: z.string().max(400),
  team_roles: z.array(z.enum(TEAM_ROLES as [string, ...string[]])).max(7),
  source_research_id: z.string().max(64).optional(),
});

export async function createIdea(_: unknown, fd: FormData): Promise<ActionResult> {
  const p = ideaSchema.safeParse({ ...Object.fromEntries(fd), team_roles: fd.getAll("team_roles") });
  if (!p.success) return { ok: false, error: "Maydonlarni tekshiring", fieldErrors: zodErrors(p.error.issues) };
  const d = p.data;
  return withUser(async ({ supabase, userId }) => {
    const { data: idea, error } = await supabase.from("ideas").insert({
      author_id: userId, title: d.title, problem: d.problem, solution: d.solution, audience: d.audience, category: d.category,
      description: d.description || null, stage: d.stage, team_roles: d.team_roles, source_research_id: d.source_research_id || null,
      required_skills: d.required_skills.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 15),
    }).select("id").single();
    if (error || !idea) return { ok: false, error: "G'oyani saqlab bo'lmadi" };
    const { data: project } = await supabase.from("projects").insert({ idea_id: idea.id, owner_id: userId, name: d.title, summary: d.solution.slice(0, 200), stage: d.stage }).select("id").single();
    if (project) await supabase.from("project_members").insert({ project_id: project.id, user_id: userId, role: "owner", title: "Asoschi" });
    revalidatePath("/ideas");
    return { ok: true, data: idea.id, message: "G'oya e'lon qilindi va loyiha maydoni yaratildi" };
  }, { rate: { bucket: "idea", max: 5, windowSec: 3600 } });
}

export async function voteIdea(ideaId: string, on: boolean): Promise<ActionResult> {
  return withUser(async ({ supabase, userId }) => {
    const { data: idea } = await supabase.from("ideas").select("author_id").eq("id", ideaId).single();
    if (idea?.author_id === userId) return { ok: false, error: "O'z g'oyangizga ovoz bera olmaysiz" };
    const q = on ? supabase.from("reactions").insert({ user_id: userId, target_type: "idea", target_id: ideaId })
      : supabase.from("reactions").delete().eq("user_id", userId).eq("target_type", "idea").eq("target_id", ideaId);
    const { error } = await q;
    if (error && error.code !== "23505") return { ok: false, error: "Ovoz saqlanmadi" };
    revalidatePath("/ideas");
    return { ok: true, message: on ? "Ovoz berildi" : "Ovoz qaytarildi" };
  }, { rate: { bucket: "vote", max: 60, windowSec: 600 } });
}

export async function applyToProject(_: unknown, fd: FormData): Promise<ActionResult> {
  const p = z.object({ project_id: z.string().min(1).max(64), role_title: z.string().min(2).max(80), message: z.string().trim().min(10, "Kamida 10 belgi").max(2000) })
    .safeParse(Object.fromEntries(fd));
  if (!p.success) return { ok: false, error: "Maydonlarni tekshiring", fieldErrors: zodErrors(p.error.issues) };
  return withUser(async ({ supabase, userId }) => {
    const { error } = await supabase.from("project_applications").insert({ ...p.data, user_id: userId });
    if (error) return { ok: false, error: error.code === "23505" ? "Siz allaqachon ariza bergansiz" : "Ariza yuborilmadi (balki allaqachon a'zosiz)" };
    const { data: pr } = await supabase.from("projects").select("owner_id, name, idea_id").eq("id", p.data.project_id).single();
    if (pr) await supabase.from("notifications").insert({ user_id: pr.owner_id, type: "team_application", title: `${pr.name}: yangi ariza`, body: p.data.role_title, link: `/ideas/${pr.idea_id}` });
    return { ok: true, message: "Ariza yuborildi. Loyiha egasi javob berganda xabar olasiz." };
  }, { rate: { bucket: "apply", max: 10, windowSec: 3600 } });
}

export async function decideApplication(appId: string, accept: boolean): Promise<ActionResult> {
  return withUser(async ({ supabase }) => {
    const { error } = await supabase.rpc("decide_project_application", { app_id: appId, accept });
    if (error) return { ok: false, error: error.message.includes("forbidden") ? "Faqat loyiha egasi qaror qiladi" : "Saqlab bo'lmadi" };
    revalidatePath("/ideas", "layout");
    return { ok: true, message: accept ? "Qabul qilindi — jamoaga qo'shildi" : "Rad etildi" };
  });
}

export async function addTask(projectId: string, title: string): Promise<ActionResult> {
  const t = title.trim();
  if (t.length < 2 || t.length > 200) return { ok: false, error: "Vazifa nomi 2–200 belgi" };
  return withUser(async ({ supabase, userId }) => {
    const { error } = await supabase.from("project_tasks").insert({ project_id: projectId, title: t, created_by: userId });
    if (error) return { ok: false, error: "Faqat jamoa a'zolari vazifa qo'sha oladi" };
    revalidatePath("/ideas", "layout");
    return { ok: true, message: "Vazifa qo'shildi" };
  });
}

export async function moveTask(taskId: string, status: "todo" | "in_progress" | "done"): Promise<ActionResult> {
  return withUser(async ({ supabase }) => {
    const { error } = await supabase.from("project_tasks").update({ status }).eq("id", taskId);
    if (error) return { ok: false, error: "Saqlab bo'lmadi" };
    revalidatePath("/ideas", "layout");
    return { ok: true, message: "Vazifa yangilandi" };
  });
}
