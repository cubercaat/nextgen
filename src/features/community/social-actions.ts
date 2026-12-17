"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { withUser } from "@/lib/actions";
import type { ActionResult } from "@/types";

export async function sendMessage(conversationId: string, body: string): Promise<ActionResult> {
  const p = z.object({ c: z.string().min(1).max(64), b: z.string().trim().min(1).max(4000) }).safeParse({ c: conversationId, b: body });
  if (!p.success) return { ok: false, error: "Xabar bo'sh yoki juda uzun" };
  return withUser(async ({ supabase, userId }) => {
    const { error } = await supabase.from("messages").insert({ conversation_id: p.data.c, sender_id: userId, body: p.data.b });
    if (error) return { ok: false, error: "Yuborilmadi (siz bloklangan bo'lishingiz mumkin)" };
    revalidatePath("/messages");
    return { ok: true, message: "Yuborildi" };
  }, { rate: { bucket: "msg", max: 60, windowSec: 60 } });
}

export async function startConversation(otherUserId: string): Promise<ActionResult> {
  const r = await withUser<string>(async ({ supabase }) => {
    const { data, error } = await supabase.rpc("start_direct_conversation", { other: otherUserId });
    if (error) return { ok: false, error: error.message.includes("not accepting") ? "Foydalanuvchi xabar qabul qilmaydi" : "Suhbat boshlanmadi" };
    return { ok: true, data: data as string };
  }, { rate: { bucket: "conv", max: 20, windowSec: 3600 } });
  if (r.ok) redirect(`/messages?c=${r.data}`);
  return r;
}

export async function markNotifications(ids: string[] | "all"): Promise<ActionResult> {
  return withUser(async ({ supabase, userId }) => {
    let q = supabase.from("notifications").update({ read_at: new Date().toISOString() }).eq("user_id", userId).is("read_at", null);
    if (ids !== "all") q = q.in("id", ids.slice(0, 200));
    const { error } = await q;
    if (error) return { ok: false, error: "Yangilab bo'lmadi" };
    revalidatePath("/", "layout");
    return { ok: true, message: "O'qilgan deb belgilandi" };
  });
}
