"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { withUser, zodErrors } from "@/lib/actions";
import { safeUrl } from "@/lib/utils";
import type { ActionResult } from "@/types";

export async function createOrganization(_: unknown, fd: FormData): Promise<ActionResult> {
  const p = z.object({
    name: z.string().trim().min(2).max(140), type: z.enum(["university", "company", "education", "ngo", "incubator", "sponsor"]),
    slug: z.string().trim().toLowerCase().regex(/^[a-z0-9-]{2,60}$/, "a-z, 0-9 va -"), website: z.string().trim().max(300),
    description: z.string().trim().min(20, "Kamida 20 belgi").max(2000), city: z.string().max(80),
  }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { ok: false, error: "Maydonlarni tekshiring", fieldErrors: zodErrors(p.error.issues) };
  return withUser(async ({ supabase, userId }) => {
    const { data: org, error } = await supabase.from("organizations").insert({ ...p.data, website: safeUrl(p.data.website), created_by: userId, verified: false }).select("id").single();
    if (error || !org) return { ok: false, error: error?.code === "23505" ? "Bu manzil band" : "Saqlab bo'lmadi" };
    // membership row is created by staff on verification (org members table is admin-managed)
    await supabase.from("notifications").insert({ user_id: userId, type: "system", title: "Tashkilot arizasi qabul qilindi", body: "Admin tekshiruvidan so'ng tasdiqlanadi." });
    revalidatePath("/partners");
    return { ok: true, message: "Ariza yuborildi. Admin tekshirgach hamkor imkoniyatlari ochiladi." };
  }, { rate: { bucket: "org", max: 3, windowSec: 86400 } });
}
