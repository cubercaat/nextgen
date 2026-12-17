"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { withUser, zodErrors } from "@/lib/actions";
import type { ActionResult } from "@/types";

const targets = ["post", "comment", "idea", "message", "user", "opportunity", "submission", "research", "dataset", "publication", "feed_post", "feed_comment"] as const;

export async function reportContent(input: { targetType: (typeof targets)[number]; targetId: string; reason: string; details?: string }): Promise<ActionResult> {
  const p = z.object({
    targetType: z.enum(targets), targetId: z.string().min(1).max(64),
    reason: z.enum(["spam", "harassment", "fraud", "inappropriate", "misinformation", "security_disclosure", "other"]), details: z.string().max(1000).optional(),
  }).safeParse(input);
  if (!p.success) return { ok: false, error: "Sababni tanlang" };
  return withUser(async ({ supabase, userId }) => {
    const { error } = await supabase.from("reports").insert({ reporter_id: userId, target_type: p.data.targetType, target_id: p.data.targetId, reason: p.data.reason, details: p.data.details });
    if (error?.code === "23505") return { ok: true, message: "Siz bu kontent haqida allaqachon xabar bergansiz" };
    if (error) return { ok: false, error: "Yuborib bo'lmadi" };
    return { ok: true, message: "Rahmat. Moderatorlar ko'rib chiqadi." };
  }, { rate: { bucket: "report", max: 20, windowSec: 3600 } });
}

const postSchema = z.object({
  kind: z.enum(["discussion", "question", "project", "event", "learning"]),
  topic: z.string().trim().min(2).max(40),
  title: z.string().trim().min(5, "Kamida 5 belgi").max(200),
  body: z.string().trim().min(10, "Kamida 10 belgi").max(10000),
});
export async function createPost(_: unknown, fd: FormData): Promise<ActionResult> {
  const p = postSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { ok: false, error: "Maydonlarni tekshiring", fieldErrors: zodErrors(p.error.issues) };
  return withUser(async ({ supabase, userId }) => {
    const { error } = await supabase.from("community_posts").insert({ ...p.data, author_id: userId });
    if (error) return { ok: false, error: "Joylab bo'lmadi" };
    revalidatePath("/community");
    return { ok: true, message: "Post joylandi" };
  }, { rate: { bucket: "post", max: 10, windowSec: 3600 } });
}

export async function blockUser(userId: string): Promise<ActionResult> {
  return withUser(async ({ supabase, userId: me }) => {
    if (me === userId) return { ok: false, error: "O'zingizni bloklab bo'lmaydi" };
    const { error } = await supabase.from("user_blocks").upsert({ blocker_id: me, blocked_id: userId });
    if (error) return { ok: false, error: "Bloklab bo'lmadi" };
    revalidatePath("/community");
    return { ok: true, message: "Foydalanuvchi bloklandi" };
  });
}
