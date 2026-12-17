"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { audit, withUser } from "@/lib/actions";
import type { ActionResult } from "@/types";

const STAFF = { roles: ["admin", "moderator"] as ("admin" | "moderator")[] };
const id = z.string().min(1).max(64);

async function modLog(ctx: Parameters<Parameters<typeof withUser>[0]>[0], targetType: string, targetId: string, action: string, reason?: string) {
  await ctx.supabase.from("moderation_actions").insert({ moderator_id: ctx.userId, target_type: targetType, target_id: targetId, action, reason });
  await audit(ctx, `moderation.${action}`, targetType, targetId, { reason });
}

export async function moderateOpportunity(oppId: string, action: "approve" | "reject" | "verify" | "expire", reason?: string): Promise<ActionResult> {
  if (!id.safeParse(oppId).success) return { ok: false, error: "Noto'g'ri ID" };
  return withUser(async (ctx) => {
    const now = new Date().toISOString();
    const { data: o } = await ctx.supabase.from("opportunities").select("official_url, submitted_by, title").eq("id", oppId).single();
    if (!o) return { ok: false, error: "Topilmadi" };
    if (action === "verify" && !o.official_url) return { ok: false, error: "Rasmiy havolasiz tasdiqlab bo'lmaydi" };
    const patch = action === "approve" ? { status: "published", published_at: now }
      : action === "reject" ? { status: "rejected", rejection_reason: reason ?? null }
      : action === "verify" ? { status: "published", verification: "verified", last_verified_at: now, verified_by: ctx.userId, published_at: now }
      : { status: "archived" };
    const { error } = await ctx.supabase.from("opportunities").update(patch).eq("id", oppId);
    if (error) return { ok: false, error: "Saqlab bo'lmadi" };
    if (o.submitted_by && action !== "expire") await ctx.supabase.from("notifications").insert({ user_id: o.submitted_by, type: "system",
      title: action === "reject" ? `E'lon rad etildi: ${o.title}` : `E'lon chop etildi: ${o.title}`, body: reason ?? null });
    await modLog(ctx, "opportunity", oppId, action === "expire" ? "expire" : action, reason);
    revalidatePath("/admin");
    return { ok: true, message: "Bajarildi" };
  }, STAFF);
}

export async function resolveReport(reportId: string, outcome: "hide" | "dismiss"): Promise<ActionResult> {
  return withUser(async (ctx) => {
    const { data: r } = await ctx.supabase.from("reports").select("target_type, target_id").eq("id", reportId).single();
    if (!r) return { ok: false, error: "Topilmadi" };
    if (outcome === "hide") {
      const table = { post: "community_posts", comment: "comments", research: "research_projects", feed_post: "feed_posts", feed_comment: "feed_comments" }[r.target_type as string];
      if (table) await ctx.supabase.from(table).update({ is_hidden: true }).eq("id", r.target_id);
      else if (r.target_type === "idea") await ctx.supabase.from("ideas").update({ status: "archived" }).eq("id", r.target_id);
      else if (r.target_type === "opportunity") await ctx.supabase.from("opportunities").update({ status: "archived" }).eq("id", r.target_id);
      else if (r.target_type === "dataset") await ctx.supabase.from("datasets").update({ status: "archived" }).eq("id", r.target_id);
      else if (r.target_type === "publication") await ctx.supabase.from("publications").update({ status: "archived" }).eq("id", r.target_id);
    }
    await ctx.supabase.from("reports").update({ status: outcome === "hide" ? "resolved" : "dismissed", handled_by: ctx.userId, handled_at: new Date().toISOString() }).eq("id", reportId);
    await modLog(ctx, r.target_type, r.target_id, outcome === "hide" ? "hide" : "restore");
    revalidatePath("/admin");
    return { ok: true, message: outcome === "hide" ? "Kontent yashirildi" : "Shikoyat yopildi" };
  }, STAFF);
}

export async function setUserStatus(userId: string, status: "active" | "suspended", reason: string): Promise<ActionResult> {
  return withUser(async (ctx) => {
    if (userId === ctx.userId) return { ok: false, error: "O'zingizni to'xtata olmaysiz" };
    if (reason.trim().length < 5) return { ok: false, error: "Sababni yozing" };
    const { error } = await ctx.supabase.from("profiles").update({ status }).eq("id", userId);
    if (error) return { ok: false, error: "Saqlab bo'lmadi (faqat admin)" };
    await modLog(ctx, "user", userId, status === "suspended" ? "suspend" : "unsuspend", reason);
    revalidatePath("/admin");
    return { ok: true, message: status === "suspended" ? "Hisob to'xtatildi" : "Hisob tiklandi" };
  }, { roles: ["admin"] });
}

export async function setUserRole(userId: string, role: "user" | "mentor" | "partner" | "moderator" | "admin"): Promise<ActionResult> {
  return withUser(async (ctx) => {
    if (userId === ctx.userId) return { ok: false, error: "O'z rolingizni o'zgartira olmaysiz" };
    const { error } = await ctx.supabase.from("profiles").update({ role }).eq("id", userId);
    if (error) return { ok: false, error: "Saqlab bo'lmadi" };
    await modLog(ctx, "user", userId, "role_change", role);
    revalidatePath("/admin");
    return { ok: true, message: `Rol: ${role}` };
  }, { roles: ["admin"] });
}

export async function moderateOpenLab(kind: "dataset" | "mentor" | "organization", targetId: string, action: "approve" | "official" | "reject"): Promise<ActionResult> {
  return withUser(async (ctx) => {
    const now = new Date().toISOString();
    let error;
    if (kind === "dataset") ({ error } = await ctx.supabase.from("datasets").update(
      action === "reject" ? { status: "rejected" } : action === "official" ? { status: "published", is_official: true } : { status: "published" }).eq("id", targetId));
    if (kind === "mentor") ({ error } = await ctx.supabase.from("mentor_profiles").update({ verified: action !== "reject", verified_at: action !== "reject" ? now : null }).eq("user_id", targetId));
    if (kind === "organization") ({ error } = await ctx.supabase.from("organizations").update({ verified: action !== "reject", verified_at: action !== "reject" ? now : null }).eq("id", targetId));
    if (error) return { ok: false, error: "Saqlab bo'lmadi" };
    await modLog(ctx, kind, targetId, action === "reject" ? "reject" : "verify");
    revalidatePath("/admin");
    return { ok: true, message: "Bajarildi" };
  }, STAFF);
}
