"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { withUser, zodErrors } from "@/lib/actions";
import { safeUrl } from "@/lib/utils";
import type { ActionResult } from "@/types";

const uuid = z.string().regex(/^[0-9a-f-]{36}$/);

export async function toggleFollow(userId: string, on: boolean): Promise<ActionResult> {
  if (!uuid.safeParse(userId).success) return { ok: false, error: "Noto'g'ri so'rov" };
  return withUser(async ({ supabase, userId: me }) => {
    if (me === userId) return { ok: false, error: "O'zingizni kuzata olmaysiz" };
    const { error } = on
      ? await supabase.from("follows").insert({ follower_id: me, following_id: userId })
      : await supabase.from("follows").delete().eq("follower_id", me).eq("following_id", userId);
    if (error && error.code !== "23505") return { ok: false, error: "Saqlab bo'lmadi" };
    revalidatePath("/feed"); revalidatePath("/people");
    return { ok: true, message: on ? "Kuzatyapsiz" : "Kuzatish to'xtatildi" };
  }, { rate: { bucket: "follow", max: 100, windowSec: 3600 } });
}

/** Free stars: one per person per thing. Owner is resolved by the database, never trusted from the client. */
export async function toggleStar(targetType: "user" | "post" | "project", targetId: string, on: boolean): Promise<ActionResult> {
  if (!["user", "post", "project"].includes(targetType) || !uuid.safeParse(targetId).success) return { ok: false, error: "Noto'g'ri so'rov" };
  return withUser(async ({ supabase, userId }) => {
    if (on) {
      const { error } = await supabase.from("stars").insert({ giver_id: userId, target_type: targetType, target_id: targetId, owner_id: userId });
      if (error?.message.includes("yourself")) return { ok: false, error: "O'zingizga yulduz bera olmaysiz" };
      if (error?.message.includes("too new")) return { ok: false, error: "Yulduz berish ro'yxatdan o'tgandan 24 soat keyin ochiladi" };
      if (error?.message.includes("daily limit")) return { ok: false, error: "Bugungi limit tugadi: kuniga 30 ta yulduz" };
      if (error && error.code !== "23505") return { ok: false, error: "Yulduz berib bo'lmadi" };
    } else {
      const { error } = await supabase.from("stars").delete().eq("giver_id", userId).eq("target_type", targetType).eq("target_id", targetId);
      if (error) return { ok: false, error: "Saqlab bo'lmadi" };
    }
    return { ok: true, message: on ? "⭐ berildi" : "Yulduz qaytarildi" };
  }, { rate: { bucket: "star", max: 200, windowSec: 3600 } });
}

const postSchema = z.object({
  kind: z.enum(["update", "win", "finding", "project", "question", "resource"]),
  body: z.string().trim().min(1, "Bo'sh post joylab bo'lmaydi").max(2000),
  link_url: z.string().trim().max(500).refine((v) => v === "" || !!safeUrl(v), "Havola https:// bilan boshlansin"),
});

export async function createFeedPost(_: unknown, fd: FormData): Promise<ActionResult> {
  const p = postSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { ok: false, error: "Postni tekshiring", fieldErrors: zodErrors(p.error.issues) };
  return withUser(async ({ supabase, userId }) => {
    const { error } = await supabase.from("feed_posts").insert({ author_id: userId, kind: p.data.kind, body: p.data.body, link_url: safeUrl(p.data.link_url) });
    if (error) return { ok: false, error: "Joylab bo'lmadi" };
    revalidatePath("/feed");
    return { ok: true, message: "Post joylandi — kuzatuvchilaringizga xabar boradi" };
  }, { rate: { bucket: "feed-post", max: 20, windowSec: 3600 } });
}

export async function deleteFeedPost(id: string): Promise<ActionResult> {
  return withUser(async ({ supabase, userId }) => {
    const { error } = await supabase.from("feed_posts").delete().eq("id", id).eq("author_id", userId);
    if (error) return { ok: false, error: "O'chirib bo'lmadi" };
    revalidatePath("/feed");
    return { ok: true, message: "Post o'chirildi" };
  });
}

export async function addFeedComment(postId: string, body: string): Promise<ActionResult> {
  const b = body.trim();
  if (!b || b.length > 1000) return { ok: false, error: "Izoh 1–1000 belgi" };
  return withUser(async ({ supabase, userId }) => {
    const { error } = await supabase.from("feed_comments").insert({ post_id: postId, author_id: userId, body: b });
    if (error) return { ok: false, error: "Izoh qo'shilmadi" };
    return { ok: true, message: "Izoh qo'shildi" };
  }, { rate: { bucket: "feed-comment", max: 60, windowSec: 3600 } });
}

export async function setDiscoverable(on: boolean): Promise<ActionResult> {
  return withUser(async ({ supabase, userId }) => {
    const { error } = await supabase.from("profiles").update({ discoverable: on }).eq("id", userId);
    if (error) return { ok: false, error: "Saqlab bo'lmadi" };
    revalidatePath("/people");
    return { ok: true, message: on ? "Endi sizni qidiruvda topishadi" : "Qidiruvdan yashirildingiz" };
  });
}

export async function loadComments(postId: string) {
  const { getViewer } = await import("@/lib/session");
  const { listComments } = await import("@/lib/data/people");
  const v = await getViewer();
  if (!v) return [];
  return listComments(postId, v.profile.id);
}
