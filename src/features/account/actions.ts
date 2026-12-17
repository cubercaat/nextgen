"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { withUser, zodErrors } from "@/lib/actions";
import { isDemoMode } from "@/lib/env";
import { generateRoadmap, GOALS } from "@/lib/data/roadmap-templates";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "@/types";

const onboardingSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  age_range: z.enum(["14-17", "18-21", "22-25", "26-30", "30+"]),
  city: z.string().trim().min(2).max(80),
  education_level: z.enum(["school", "graduate", "bachelor", "master", "phd", "professional", "other"]),
  interests: z.array(z.string().max(40)).min(1, "Kamida bitta qiziqish tanlang").max(12),
  skills: z.array(z.string().max(60)).max(30),
  goal: z.string().max(60),
  custom_goal: z.string().max(140).optional(),
  languages: z.array(z.enum(["uz", "ru", "en", "tr", "de", "ko", "other"])).min(1),
  experience_level: z.enum(["beginner", "intermediate", "advanced"]),
});
export type OnboardingInput = z.infer<typeof onboardingSchema>;

export async function completeOnboarding(input: OnboardingInput): Promise<ActionResult> {
  const parsed = onboardingSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Ma'lumotlarni tekshiring", fieldErrors: zodErrors(parsed.error.issues) };
  const d = parsed.data;
  const r = await withUser(async ({ supabase, userId }) => {
    const { error } = await supabase.from("profiles").update({
      full_name: d.full_name, age_range: d.age_range, city: d.city, education_level: d.education_level,
      interests: d.interests, languages: d.languages, experience_level: d.experience_level, onboarded: true,
      discoverable: d.age_range !== "14-17",
    }).eq("id", userId);
    if (error) return { ok: false, error: "Profilni saqlab bo'lmadi" };
    await supabase.from("user_skills").delete().eq("user_id", userId);
    if (d.skills.length) await supabase.from("user_skills").insert(d.skills.map((skill) => ({ user_id: userId, skill, level: d.experience_level })));
    const goalTitle = d.goal === "custom" ? d.custom_goal || "Shaxsiy maqsad" : GOALS.find((g) => g.key === d.goal)?.title ?? d.goal;
    await supabase.from("user_goals").delete().eq("user_id", userId);
    await supabase.from("user_goals").insert({ user_id: userId, goal_key: d.goal, title: goalTitle, is_primary: true });
    // Initial roadmap so the dashboard is useful from day one
    await createRoadmapRows(supabase, userId, d.goal, d.experience_level, d.goal === "custom" ? d.custom_goal : undefined);
    await supabase.from("notifications").insert({ user_id: userId, type: "system", title: "NEXTGEN'ga xush kelibsiz!", body: "Yo'l xaritangiz tayyor.", link: "/futuremap" });
    return { ok: true };
  });
  if (r.ok) redirect("/dashboard?welcome=1");
  return r;
}

export async function createRoadmapRows(
  supabase: Awaited<ReturnType<typeof createClient>>, userId: string, goal: string, level: "beginner" | "intermediate" | "advanced", custom?: string,
) {
  const plan = generateRoadmap(goal, level, custom);
  await supabase.from("roadmaps").update({ is_active: false }).eq("user_id", userId);
  const { data: rm, error } = await supabase.from("roadmaps").insert({
    user_id: userId, goal_key: plan.goal_key, title: plan.title, objective: plan.objective,
    starting_level: plan.starting_level, estimated_weeks: plan.estimated_weeks, generated_by: plan.generated_by,
  }).select("id").single();
  if (error || !rm) throw new Error(error?.message ?? "roadmap");
  for (const s of plan.stages) {
    const { data: st } = await supabase.from("roadmap_stages").insert({
      roadmap_id: rm.id, position: s.position, title: s.title, description: s.description, skills: s.skills, estimated_weeks: s.estimated_weeks,
    }).select("id").single();
    if (st) await supabase.from("roadmap_tasks").insert(s.tasks.map((t, i) => ({ stage_id: st.id, position: i, title: t.title, kind: t.kind, resource_url: t.resource_url })));
  }
  return rm.id as string;
}

const profileSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  username: z.string().trim().toLowerCase().regex(/^[a-z0-9_]{3,30}$/, "3–30 belgi: a-z, 0-9, _").or(z.literal("")),
  headline: z.string().max(160),
  bio: z.string().max(1200),
  city: z.string().max(80),
  profile_visibility: z.enum(["private", "partners", "public"]),
});

export async function updateProfile(_: unknown, fd: FormData): Promise<ActionResult> {
  const parsed = profileSchema.safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { ok: false, error: "Maydonlarni tekshiring", fieldErrors: zodErrors(parsed.error.issues) };
  return withUser(async ({ supabase, userId }) => {
    const { error } = await supabase.from("profiles").update({ ...parsed.data, username: parsed.data.username || null }).eq("id", userId);
    if (error) return { ok: false, error: error.code === "23505" ? "Bu username band" : "Saqlab bo'lmadi" };
    revalidatePath("/", "layout");
    return { ok: true, message: "Profil yangilandi" };
  });
}

const prefSchema = z.object({
  notify_deadlines: z.boolean(), notify_deadline_days: z.coerce.number().int().min(1).max(30),
  notify_matches: z.boolean(), notify_messages: z.boolean(), notify_projects: z.boolean(), notify_email: z.boolean(),
  show_portfolio_to_partners: z.boolean(), allow_messages_from: z.enum(["everyone", "connections", "nobody"]),
});
export async function updatePreferences(input: z.infer<typeof prefSchema>): Promise<ActionResult> {
  const parsed = prefSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Noto'g'ri qiymat" };
  return withUser(async ({ supabase, userId }) => {
    const { error } = await supabase.from("user_preferences").upsert({ user_id: userId, ...parsed.data });
    if (error) return { ok: false, error: "Saqlab bo'lmadi" };
    return { ok: true, message: "Sozlamalar saqlandi" };
  });
}

export async function deleteAccount(confirm: string): Promise<ActionResult> {
  if (confirm !== "O'CHIRISH") return { ok: false, error: "Tasdiqlash uchun O'CHIRISH deb yozing" };
  if (isDemoMode()) return { ok: false, demo: true, error: "Demo rejimda hisobni o'chirib bo'lmaydi." };
  const r = await withUser(async ({ supabase }) => {
    const { error } = await supabase.rpc("delete_my_account");
    if (error) return { ok: false, error: "Hisobni o'chirib bo'lmadi" };
    await supabase.auth.signOut();
    return { ok: true };
  });
  if (r.ok) redirect("/?deleted=1");
  return r;
}

/** Lets a new user go straight to the dashboard; profile can be completed later in Settings. */
export async function skipOnboarding(): Promise<ActionResult> {
  const r = await withUser(async ({ supabase, userId }) => {
    const { error } = await supabase.from("profiles").update({ onboarded: true }).eq("id", userId);
    if (error) return { ok: false, error: "Saqlab bo'lmadi" };
    return { ok: true };
  });
  if (r.ok) redirect("/dashboard");
  return r;
}
