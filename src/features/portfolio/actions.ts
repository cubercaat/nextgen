"use server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { withUser, zodErrors } from "@/lib/actions";
import { SUPABASE_URL } from "@/lib/env";
import { fetchGithubRepos, validGithubUsername, type GhRepo } from "@/lib/github";
import { COVER_PRESETS } from "@/lib/portfolio-covers";
import { safeUrl } from "@/lib/utils";
import type { ActionResult } from "@/types";

const done = (message: string): ActionResult => { revalidatePath("/portfolio"); revalidatePath("/", "layout"); return { ok: true, message }; };

/** Only accept images stored in this user's own folder, GitHub avatars, or built-in presets. */
function allowedImage(kind: "avatar" | "cover", value: string, userId: string) {
  if (value === "") return true;
  if (kind === "cover" && value.startsWith("preset:")) return value.slice(7) in COVER_PRESETS;
  if (kind === "avatar" && /^https:\/\/avatars\.githubusercontent\.com\/u\/\d+(\?v=\d+)?$/.test(value)) return true;
  const bucket = kind === "avatar" ? "avatars" : "covers";
  return value.startsWith(`${SUPABASE_URL}/storage/v1/object/public/${bucket}/${userId}/`);
}

export async function setProfileImage(kind: "avatar" | "cover", value: string): Promise<ActionResult> {
  return withUser(async ({ supabase, userId }) => {
    if (!allowedImage(kind, value, userId)) return { ok: false, error: "Bu rasmni ishlatib bo'lmaydi" };
    const col = kind === "avatar" ? "avatar_url" : "cover_url";
    const { error } = await supabase.from("profiles").update({ [col]: value || null }).eq("id", userId);
    if (error) return { ok: false, error: "Saqlab bo'lmadi" };
    return done(kind === "avatar" ? "Profil rasmi yangilandi" : "Muqova yangilandi");
  });
}

const profileSchema = z.object({
  headline: z.string().trim().max(160),
  bio: z.string().trim().max(1200),
  github_username: z.string().trim().max(39).refine((v) => v === "" || validGithubUsername(v), "GitHub username noto'g'ri"),
  website: z.string().trim().max(300).refine((v) => v === "" || !!safeUrl(v), "https:// bilan boshlanadigan havola"),
  telegram: z.string().trim().max(40).regex(/^@?[A-Za-z0-9_]{0,32}$/, "Masalan: @username"),
  linkedin: z.string().trim().max(300).refine((v) => v === "" || /^https:\/\/(www\.)?linkedin\.com\//.test(v), "linkedin.com havolasi"),
});

export async function savePortfolioProfile(_: unknown, fd: FormData): Promise<ActionResult> {
  const p = profileSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { ok: false, error: "Maydonlarni tekshiring", fieldErrors: zodErrors(p.error.issues) };
  const d = p.data;
  return withUser(async ({ supabase, userId }) => {
    const social_links = Object.fromEntries(Object.entries({
      website: safeUrl(d.website) ?? "", telegram: d.telegram.replace(/^@/, ""), linkedin: d.linkedin,
    }).filter(([, v]) => v));
    const { error } = await supabase.from("profiles").update({
      headline: d.headline || null, bio: d.bio || null, github_username: d.github_username || null, social_links,
    }).eq("id", userId);
    if (error) return { ok: false, error: "Saqlab bo'lmadi" };
    return done("Profil saqlandi");
  });
}

export async function listMyGithubRepos(): Promise<ActionResult<{ repos: GhRepo[]; imported: string[] }>> {
  return withUser(async ({ supabase, userId }) => {
    const { data: p } = await supabase.from("profiles").select("github_username").eq("id", userId).single();
    if (!p?.github_username) return { ok: false, error: "Avval GitHub username'ingizni kiriting va saqlang" };
    const { repos, error } = await fetchGithubRepos(p.github_username);
    if (error) return { ok: false, error };
    const { data: have } = await supabase.from("portfolio_projects").select("repo_url").eq("user_id", userId).eq("source", "github");
    return { ok: true, data: { repos, imported: (have ?? []).map((h) => h.repo_url as string) } };
  });
}

/** Imports the chosen repositories. Metadata is re-fetched from GitHub on the server, never trusted from the client. */
export async function importGithubRepos(fullNames: string[]): Promise<ActionResult> {
  if (!Array.isArray(fullNames) || fullNames.length > 30) return { ok: false, error: "Ko'pi bilan 30 ta repozitoriy" };
  return withUser(async ({ supabase, userId }) => {
    const { data: p } = await supabase.from("profiles").select("github_username").eq("id", userId).single();
    if (!p?.github_username) return { ok: false, error: "GitHub ulanmagan" };
    const { repos, error } = await fetchGithubRepos(p.github_username);
    if (error) return { ok: false, error };
    const chosen = repos.filter((r) => fullNames.includes(r.full_name));
    // remove previously imported repos that were unticked
    const keep = chosen.map((r) => r.html_url);
    const { data: existing } = await supabase.from("portfolio_projects").select("id, repo_url").eq("user_id", userId).eq("source", "github");
    const drop = (existing ?? []).filter((e) => !keep.includes(e.repo_url as string)).map((e) => e.id);
    if (drop.length) await supabase.from("portfolio_projects").delete().in("id", drop);
    if (chosen.length) {
      const { error: upErr } = await supabase.from("portfolio_projects").upsert(chosen.map((r, i) => ({
        user_id: userId, source: "github", title: r.name, description: r.description, repo_url: r.html_url,
        homepage_url: safeUrl(r.homepage), language: r.language, stars: r.stargazers_count, forks: r.forks_count,
        topics: (r.topics ?? []).slice(0, 6), repo_updated_at: r.pushed_at, sort: i,
      })), { onConflict: "user_id,repo_url" });
      if (upErr) return { ok: false, error: "Saqlab bo'lmadi" };
    }
    return done(`${chosen.length} ta loyiha portfolioda`);
  }, { rate: { bucket: "gh-import", max: 20, windowSec: 3600 } });
}

const projectSchema = z.object({
  title: z.string().trim().min(2, "Nomini yozing").max(100),
  description: z.string().trim().max(400),
  homepage_url: z.string().trim().max(300).refine((v) => v === "" || !!safeUrl(v), "https:// havola"),
  repo_url: z.string().trim().max(300).refine((v) => v === "" || !!safeUrl(v), "https:// havola"),
  topics: z.string().trim().max(200),
  cover_url: z.string().trim().max(500),
});

export async function addManualProject(_: unknown, fd: FormData): Promise<ActionResult> {
  const p = projectSchema.safeParse(Object.fromEntries(fd));
  if (!p.success) return { ok: false, error: "Maydonlarni tekshiring", fieldErrors: zodErrors(p.error.issues) };
  const d = p.data;
  return withUser(async ({ supabase, userId }) => {
    if (d.cover_url && !d.cover_url.startsWith(`${SUPABASE_URL}/storage/v1/object/public/covers/${userId}/`)) return { ok: false, error: "Rasm noto'g'ri" };
    const { error } = await supabase.from("portfolio_projects").insert({
      user_id: userId, source: "manual", title: d.title, description: d.description || null, homepage_url: safeUrl(d.homepage_url),
      repo_url: safeUrl(d.repo_url), cover_url: d.cover_url || null, topics: d.topics.split(",").map((t) => t.trim()).filter(Boolean).slice(0, 6),
      sort: 100,
    });
    if (error) return { ok: false, error: error.code === "23505" ? "Bu repozitoriy allaqachon qo'shilgan" : "Saqlab bo'lmadi" };
    return done("Loyiha qo'shildi");
  }, { rate: { bucket: "pf-add", max: 30, windowSec: 3600 } });
}

export async function updateProject(id: string, patch: { featured?: boolean; remove?: boolean }): Promise<ActionResult> {
  return withUser(async ({ supabase, userId }) => {
    const q = patch.remove
      ? supabase.from("portfolio_projects").delete().eq("id", id).eq("user_id", userId)
      : supabase.from("portfolio_projects").update({ featured: !!patch.featured }).eq("id", id).eq("user_id", userId);
    const { error } = await q;
    if (error) return { ok: false, error: "Saqlab bo'lmadi" };
    return done(patch.remove ? "Loyiha olib tashlandi" : patch.featured ? "Asosiy loyihalarga qo'shildi" : "Asosiylardan olindi");
  });
}
