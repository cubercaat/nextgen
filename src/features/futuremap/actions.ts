"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { withUser } from "@/lib/actions";
import { aiEnabled } from "@/lib/env";
import { createRoadmapRows } from "@/features/account/actions";
import type { ActionResult } from "@/types";

export async function toggleTask(taskId: string, done: boolean): Promise<ActionResult> {
  if (!z.string().min(1).max(64).safeParse(taskId).success) return { ok: false, error: "Noto'g'ri vazifa" };
  return withUser(async ({ supabase, userId }) => {
    const { data, error } = await supabase.from("roadmap_tasks").update({ completed_at: done ? new Date().toISOString() : null })
      .eq("id", taskId).select("stage_id").single();
    if (error || !data) return { ok: false, error: "Saqlab bo'lmadi" };
    if (done) {
      const { data: rest } = await supabase.from("roadmap_tasks").select("id").eq("stage_id", data.stage_id).is("completed_at", null);
      if (!rest?.length) {
        const { data: st } = await supabase.from("roadmap_stages").select("title").eq("id", data.stage_id).single();
        await supabase.from("notifications").insert({ user_id: userId, type: "roadmap_milestone", title: `Bosqich yakunlandi: ${st?.title ?? ""}`, link: "/futuremap" });
      }
    }
    revalidatePath("/futuremap");
    return { ok: true, message: done ? "Vazifa bajarildi" : "Vazifa qayta ochildi" };
  });
}

export async function newRoadmap(input: { goal: string; level: "beginner" | "intermediate" | "advanced"; custom?: string; useAi?: boolean }): Promise<ActionResult> {
  const p = z.object({ goal: z.string().min(2).max(60), level: z.enum(["beginner", "intermediate", "advanced"]), custom: z.string().max(140).optional(), useAi: z.boolean().optional() }).safeParse(input);
  if (!p.success) return { ok: false, error: "Maqsadni tanlang" };
  return withUser(async ({ supabase, userId }) => {
    // AI-ready: if a key is configured and requested, try AI; on any failure fall back to rules and say so truthfully.
    let note = "Yo'l xaritasi ochiq qoidalar asosida tuzildi.";
    if (p.data.useAi && !aiEnabled()) note = "AI kaliti sozlanmagan — yo'l xaritasi qoidalar asosida tuzildi.";
    if (p.data.useAi && aiEnabled()) note = "AI generatsiyasi keyingi bosqichda ulanadi; hozir qoidalar asosida tuzildi.";
    await createRoadmapRows(supabase, userId, p.data.goal, p.data.level, p.data.custom);
    revalidatePath("/futuremap");
    revalidatePath("/dashboard");
    return { ok: true, message: note };
  }, { rate: { bucket: "roadmap", max: 10, windowSec: 3600 } });
}
