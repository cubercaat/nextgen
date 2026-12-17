"use server";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { z } from "zod";
import { isDemoMode, siteUrl } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { zodErrors } from "@/lib/actions";

export type AuthState = { error?: string; message?: string; fieldErrors?: Record<string, string> } | undefined;
const DEMO = { error: "Demo rejim: autentifikatsiya Supabase kalitlari kiritilgandan keyin ishlaydi. Hozircha demo profil bilan ko'rishingiz mumkin." };

const email = z.string().trim().toLowerCase().email("Email noto'g'ri");
const password = z.string().min(6, "Kamida 6 belgi").max(72);
const safeNext = (n: unknown) => (typeof n === "string" && n.startsWith("/") && !n.startsWith("//") ? n : "/dashboard");

export async function signIn(_: AuthState, fd: FormData): Promise<AuthState> {
  if (isDemoMode()) return DEMO;
  const parsed = z.object({ email, password: z.string().min(1, "Parolni kiriting") }).safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { fieldErrors: zodErrors(parsed.error.issues) };
  const supabase = await createClient();
  const { data: allowed } = await supabase.rpc("hit_rate_limit", { bucket: "login:" + parsed.data.email, max_hits: 8, window_seconds: 600 });
  if (allowed === false) return { error: "Juda ko'p urinish. 10 daqiqadan keyin qayta urinib ko'ring." };
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    console.error("[login]", error.message);
    if (/confirm/i.test(error.message)) return { error: "Email hali tasdiqlanmagan. Pochtangizdagi havolani bosing." };
    if (/rate|limit/i.test(error.message)) return { error: "Juda ko'p urinish. Bir necha daqiqadan keyin qayta urinib ko'ring." };
    return { error: "Email yoki parol noto'g'ri." };
  }
  redirect(safeNext(fd.get("next")));
}

export async function signUp(_: AuthState, fd: FormData): Promise<AuthState> {
  if (isDemoMode()) return DEMO;
  const parsed = z.object({
    full_name: z.string().trim().min(2, "Ismingizni kiriting").max(120),
    email, password,
  }).safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { fieldErrors: zodErrors(parsed.error.issues) };
  const supabase = await createClient();
  // Supabase Auth applies its own per-IP signup rate limits.
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email, password: parsed.data.password,
    options: { data: { full_name: parsed.data.full_name }, emailRedirectTo: `${siteUrl()}/auth/callback?next=/onboarding` },
  });
  if (error) {
    console.error("[signup]", error.message);
    if (/registered|exists/i.test(error.message)) return { error: "Bu email bilan hisob allaqachon bor. “Kirish” sahifasidan kiring." };
    if (/rate|limit/i.test(error.message)) return { error: "Juda ko'p urinish. Bir necha daqiqadan keyin qayta urinib ko'ring." };
    if (/password/i.test(error.message)) return { fieldErrors: { password: "Parol juda oddiy. Boshqa parol tanlang." } };
    return { error: "Ro'yxatdan o'tib bo'lmadi. Qayta urinib ko'ring." };
  }
  if (data.session) redirect("/onboarding");
  // No session returned (e.g. email confirmation enabled): try signing in directly.
  const { error: signInError } = await supabase.auth.signInWithPassword({ email: parsed.data.email, password: parsed.data.password });
  if (!signInError) redirect("/onboarding");
  redirect(`/verify-email?email=${encodeURIComponent(parsed.data.email)}`);
}

export async function signInWithGoogle(fd: FormData) {
  if (isDemoMode()) redirect("/login?error=demo");
  const supabase = await createClient();
  const origin = (await headers()).get("origin") ?? siteUrl();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google", options: { redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(safeNext(fd.get("next")))}` },
  });
  if (error || !data.url) redirect("/login?error=oauth");
  redirect(data.url);
}

export async function forgotPassword(_: AuthState, fd: FormData): Promise<AuthState> {
  if (isDemoMode()) return DEMO;
  const parsed = email.safeParse(fd.get("email"));
  if (!parsed.success) return { fieldErrors: { email: "Email noto'g'ri" } };
  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(parsed.data, { redirectTo: `${siteUrl()}/auth/callback?next=/reset-password` });
  // Same answer whether or not the account exists (no account enumeration)
  return { message: "Agar bu email ro'yxatdan o'tgan bo'lsa, parolni tiklash havolasi yuborildi." };
}

export async function resetPassword(_: AuthState, fd: FormData): Promise<AuthState> {
  if (isDemoMode()) return DEMO;
  const parsed = z.object({ password, confirm: z.string() }).refine((d) => d.password === d.confirm, { message: "Parollar mos emas", path: ["confirm"] })
    .safeParse(Object.fromEntries(fd));
  if (!parsed.success) return { fieldErrors: zodErrors(parsed.error.issues) };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { error: "Havola eskirgan bo'lishi mumkin. Qaytadan so'rang." };
  redirect("/dashboard?password=updated");
}

export async function signOut() {
  if (!isDemoMode()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/");
}
