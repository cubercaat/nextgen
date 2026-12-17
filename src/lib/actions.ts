import "server-only";
import { isDemoMode } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult, Role } from "@/types";

export const DEMO_WRITE_ERROR: ActionResult<never> = {
  ok: false,
  demo: true,
  error: "Demo rejim: o'zgarish saqlanmadi. Supabase ulanganda bu amal ishlaydi.",
};

type Ctx = { supabase: Awaited<ReturnType<typeof createClient>>; userId: string; role: Role };

/**
 * Wraps every mutating server action:
 *  - refuses writes in demo mode (never fakes success)
 *  - requires an authenticated, active user (server-side check)
 *  - optional role check and DB-backed rate limit
 */
export async function withUser<T>(
  fn: (ctx: Ctx) => Promise<ActionResult<T>>,
  opts: { roles?: Role[]; rate?: { bucket: string; max: number; windowSec: number } } = {},
): Promise<ActionResult<T>> {
  if (isDemoMode()) return DEMO_WRITE_ERROR;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Iltimos, avval tizimga kiring." };
  const { data: profile } = await supabase.from("profiles").select("role,status").eq("id", user.id).single();
  if (!profile || profile.status !== "active") return { ok: false, error: "Hisob faol emas." };
  if (opts.roles && !opts.roles.includes(profile.role)) return { ok: false, error: "Bu amal uchun ruxsat yo'q." };
  if (opts.rate) {
    const { data: allowed } = await supabase.rpc("hit_rate_limit", {
      bucket: opts.rate.bucket, max_hits: opts.rate.max, window_seconds: opts.rate.windowSec,
    });
    if (allowed === false) return { ok: false, error: "Juda ko'p urinish. Birozdan keyin qayta urinib ko'ring." };
  }
  try {
    return await fn({ supabase, userId: user.id, role: profile.role });
  } catch (e) {
    console.error("[action]", e);
    return { ok: false, error: "Kutilmagan xatolik. Qayta urinib ko'ring." };
  }
}

export async function audit(ctx: Ctx, action: string, entity: string, entityId: string, meta: object = {}) {
  await ctx.supabase.from("audit_logs").insert({ actor_id: ctx.userId, action, entity, entity_id: entityId, meta });
}

export const zodErrors = (issues: { path: PropertyKey[]; message: string }[]) =>
  Object.fromEntries(issues.map((i) => [String(i.path[0]), i.message]));
