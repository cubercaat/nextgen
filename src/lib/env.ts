export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

/** True when real Supabase credentials are present. Otherwise the app runs in clearly-labelled DEMO mode. */
export const isSupabaseConfigured = () =>
  SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("your-project") && SUPABASE_ANON_KEY.length > 20;

export const isDemoMode = () => !isSupabaseConfigured();
export const siteUrl = () =>
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
export const googleAuthEnabled = () => process.env.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED === "true";
export const aiEnabled = () => Boolean(process.env.ANTHROPIC_API_KEY);
