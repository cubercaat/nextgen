"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { audit, withUser, zodErrors } from "@/lib/actions";
import { safeUrl } from "@/lib/utils";
import type { ActionResult, Criterion } from "@/types";

const linkKinds = ["github", "project", "portfolio", "document", "other"] as const;

export async function submitChallenge(_: unknown, fd: FormData): Promise<ActionResult> {
  const links = linkKinds.map((k) => ({ kind: k, url: safeUrl(String(fd.get(`link_${k}`) ?? "").trim()) })).filter((l) => l.url);
  const p = z.object({
    challenge_id: z.string().min(1).max(64),
    explanation: z.string().trim().min(20, "Kamida 20 belgi — nima qilganingizni tushuntiring").max(8000),
  }).safeParse({ challenge_id: fd.get("challenge_id"), explanation: fd.get("explanation") });
  if (!p.success) return { ok: false, error: "Maydonlarni tekshiring", fieldErrors: zodErrors(p.error.issues) };
  const badLink = linkKinds.some((k) => { const v = String(fd.get(`link_${k}`) ?? "").trim(); return v && !safeUrl(v); });
  if (badLink) return { ok: false, error: "Havolalar https:// bilan boshlanishi kerak", fieldErrors: { links: "Faqat https havolalar" } };
  if (!links.length) return { ok: false, error: "Kamida bitta havola qo'shing", fieldErrors: { links: "Kamida bitta havola" } };
  const file = fd.get("file") as File | null;
  return withUser(async ({ supabase, userId }) => {
    const files: string[] = [];
    if (file && file.size > 0) {
      const okType = ["application/pdf", "image/png", "image/jpeg", "image/webp"].includes(file.type);
      if (!okType || file.size > 10 * 1024 * 1024) return { ok: false, error: "Fayl: PDF yoki rasm, 10 MB gacha" };
      const path = `${userId}/${p.data.challenge_id}/${Date.now()}-${file.name.replace(/[^\w.-]/g, "_").slice(-60)}`;
      const { error } = await supabase.storage.from("submissions").upload(path, file, { contentType: file.type });
      if (error) return { ok: false, error: "Faylni yuklab bo'lmadi" };
      files.push(path);
    }
    const { error } = await supabase.from("challenge_submissions").upsert({
      challenge_id: p.data.challenge_id, user_id: userId, explanation: p.data.explanation, links, files, status: "submitted",
    }, { onConflict: "challenge_id,user_id" });
    if (error) return { ok: false, error: error.message.includes("policy") ? "Baholangan ishni qayta yuborib bo'lmaydi" : "Yuborib bo'lmadi" };
    revalidatePath("/proofit");
    return { ok: true, message: "Ish yuborildi. Mentor ko'rib chiqqach bildirishnoma olasiz." };
  }, { rate: { bucket: "submission", max: 10, windowSec: 3600 } });
}

/** Mentor / staff evaluation with structured criteria. */
export async function evaluateSubmission(input: { submissionId: string; scores: Record<string, number>; feedback: string; needsChanges: boolean }): Promise<ActionResult> {
  const p = z.object({
    submissionId: z.string().min(1), scores: z.record(z.string(), z.number().int().min(0).max(5)),
    feedback: z.string().trim().min(20, "Kamida 20 belgili izoh yozing").max(4000), needsChanges: z.boolean(),
  }).safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0]?.message ?? "Noto'g'ri qiymat" };
  return withUser(async (ctx) => {
    const { supabase, userId } = ctx;
    const { data: sub } = await supabase.from("challenge_submissions").select("id, user_id, challenge:challenges(title, evaluation_criteria)").eq("id", p.data.submissionId).single();
    if (!sub) return { ok: false, error: "Topilmadi" };
    if (sub.user_id === userId) return { ok: false, error: "O'z ishingizni baholay olmaysiz" };
    const ch = (Array.isArray(sub.challenge) ? sub.challenge[0] : sub.challenge) as { title: string; evaluation_criteria: Criterion[] };
    const crit = ch.evaluation_criteria;
    if (crit.some((c) => p.data.scores[c.key] === undefined)) return { ok: false, error: "Barcha mezonlarni baholang" };
    const totalW = crit.reduce((n, c) => n + c.weight, 0) || 1;
    const total = Math.round((crit.reduce((n, c) => n + (p.data.scores[c.key] / 5) * c.weight, 0) / totalW) * 1000) / 10;
    const { error } = await supabase.from("challenge_submissions").update({
      scores: p.data.scores, total_score: total, feedback: p.data.feedback, reviewer_id: userId, evaluation_source: "mentor",
      status: p.data.needsChanges ? "needs_changes" : "evaluated", evaluated_at: new Date().toISOString(),
    }).eq("id", p.data.submissionId);
    if (error) return { ok: false, error: "Saqlab bo'lmadi" };
    await supabase.from("notifications").insert({ user_id: sub.user_id, type: "challenge_evaluated", title: `Ishingiz baholandi: ${ch.title}`, body: `${total}/100`, link: "/proofit?tab=mine" });
    if (!p.data.needsChanges) {
      await supabase.from("portfolio_projects").insert({ user_id: sub.user_id, submission_id: sub.id, title: ch.title, description: p.data.feedback.slice(0, 300) });
    }
    await audit(ctx, "submission.evaluate", "challenge_submission", sub.id, { total });
    revalidatePath("/admin/reviews");
    return { ok: true, message: "Baho saqlandi" };
  }, { roles: ["mentor", "moderator", "admin"] });
}

export async function setPortfolioPublic(isPublic: boolean, slug: string): Promise<ActionResult> {
  const s = slug.trim().toLowerCase();
  if (isPublic && !/^[a-z0-9-]{3,40}$/.test(s)) return { ok: false, error: "Havola: 3–40 belgi, a-z, 0-9, -" };
  return withUser(async ({ supabase, userId }) => {
    const { error } = await supabase.from("portfolios").upsert({ user_id: userId, is_public: isPublic, slug: s || null });
    if (error) return { ok: false, error: error.code === "23505" ? "Bu havola band" : "Saqlab bo'lmadi" };
    revalidatePath("/portfolio");
    return { ok: true, message: isPublic ? `Portfolio ommaviy: /p/${s}` : "Portfolio yopildi" };
  });
}
