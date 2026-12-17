"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { withUser, zodErrors } from "@/lib/actions";
import { slugify } from "@/lib/utils";
import type { ActionResult, ApplicationStatus } from "@/types";

const uuidLike = z.string().min(1).max(64);

export async function toggleBookmark(opportunityId: string, on: boolean): Promise<ActionResult> {
  if (!uuidLike.safeParse(opportunityId).success) return { ok: false, error: "Noto'g'ri so'rov" };
  return withUser(async ({ supabase, userId }) => {
    if (on) {
      const { error } = await supabase.from("opportunity_bookmarks").upsert({ user_id: userId, opportunity_id: opportunityId });
      if (error) return { ok: false, error: "Saqlab bo'lmadi" };
      await supabase.from("opportunity_applications").upsert({ user_id: userId, opportunity_id: opportunityId, status: "saved" },
        { onConflict: "user_id,opportunity_id", ignoreDuplicates: true });
    } else {
      const { error } = await supabase.from("opportunity_bookmarks").delete().eq("user_id", userId).eq("opportunity_id", opportunityId);
      if (error) return { ok: false, error: "O'chirib bo'lmadi" };
    }
    revalidatePath("/saved");
    return { ok: true, message: on ? "Saqlanganlarga qo'shildi" : "Saqlanganlardan olib tashlandi" };
  }, { rate: { bucket: "bookmark", max: 120, windowSec: 60 } });
}

const statuses = ["saved", "planning", "preparing", "applied", "interview", "accepted", "rejected", "expired"] as const;
export async function setApplicationStatus(opportunityId: string, status: ApplicationStatus, notes?: string): Promise<ActionResult> {
  const p = z.object({ id: uuidLike, status: z.enum(statuses), notes: z.string().max(2000).optional() }).safeParse({ id: opportunityId, status, notes });
  if (!p.success) return { ok: false, error: "Noto'g'ri qiymat" };
  return withUser(async ({ supabase, userId }) => {
    const { error } = await supabase.from("opportunity_applications").upsert({
      user_id: userId, opportunity_id: opportunityId, status, status_changed_at: new Date().toISOString(),
      ...(notes !== undefined ? { notes } : {}),
    }, { onConflict: "user_id,opportunity_id" });
    if (error) return { ok: false, error: "Holatni saqlab bo'lmadi" };
    await supabase.from("opportunity_bookmarks").upsert({ user_id: userId, opportunity_id: opportunityId });
    revalidatePath("/saved");
    // Honest wording: we only track — the application itself happens on the official site.
    return { ok: true, message: "Shaxsiy kuzatuvingiz yangilandi (ariza tashkilot saytida topshiriladi)" };
  });
}

const submitSchema = z.object({
  title: z.string().trim().min(4).max(200),
  type: z.enum(["scholarship", "grant_international", "grant_local", "internship", "job", "hackathon", "competition",
    "startup_program", "accelerator", "incubator", "course", "volunteer", "exchange", "research", "conference", "event"]),
  organization_name: z.string().trim().min(2).max(140),
  summary: z.string().trim().min(20).max(320),
  description: z.string().trim().min(40).max(8000),
  official_url: z.string().trim().url("To'g'ri havola kiriting").startsWith("https://", "Faqat https havola"),
  deadline: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).or(z.literal("")),
  city: z.string().max(80),
  is_online: z.enum(["on"]).optional(),
});

export async function submitOpportunity(_: unknown, fd: FormData): Promise<ActionResult> {
  const p = submitSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { ok: false, error: "Maydonlarni tekshiring", fieldErrors: zodErrors(p.error.issues) };
  return withUser(async ({ supabase, userId }) => {
    const d = p.data;
    const { error } = await supabase.from("opportunities").insert({
      slug: slugify(d.title), type: d.type, title: d.title, organization_name: d.organization_name, summary: d.summary,
      description: d.description, official_url: d.official_url, deadline: d.deadline || null, city: d.city || null,
      is_online: d.is_online === "on", status: "pending", verification: "unverified", submitted_by: userId,
    });
    if (error) return { ok: false, error: "Yuborib bo'lmadi" };
    return { ok: true, message: "Yuborildi. Moderator manbani tekshirgach e'lon qilinadi." };
  }, { rate: { bucket: "opp-submit", max: 5, windowSec: 3600 } });
}
