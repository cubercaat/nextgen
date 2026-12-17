import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { isDemoMode } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { demoProfile } from "@/lib/demo/data";
import type { Profile, Role } from "@/types";

export interface Viewer { profile: Profile; demo: boolean }

/** Current signed-in user with profile, or null. In DEMO mode returns the demo profile. */
export const getViewer = cache(async (): Promise<Viewer | null> => {
  if (isDemoMode()) return { profile: demoProfile, demo: true };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const [{ data: p }, { data: skills }, { data: goals }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).single(),
    supabase.from("user_skills").select("skill, level").eq("user_id", user.id),
    supabase.from("user_goals").select("goal_key, title, is_primary").eq("user_id", user.id),
  ]);
  if (!p) return null;
  if (p.status !== "active") return null;
  return { profile: { ...p, skills: skills ?? [], goals: goals ?? [] } as Profile, demo: false };
});

export async function requireViewer(): Promise<Viewer> {
  const v = await getViewer();
  if (!v) redirect("/login");
  return v;
}

export async function requireRole(roles: Role[]): Promise<Viewer> {
  const v = await requireViewer();
  if (!roles.includes(v.profile.role)) redirect("/dashboard?denied=1");
  return v;
}
