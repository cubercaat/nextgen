import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export function daysUntil(date: string | null): number | null {
  if (!date) return null;
  const d = new Date(date + (date.length === 10 ? "T23:59:59" : ""));
  return Math.ceil((d.getTime() - Date.now()) / 86_400_000);
}

export function formatDate(date: string | null, locale = "uz") {
  if (!date) return "—";
  const months: Record<string, string[]> = {
    uz: ["yan", "fev", "mar", "apr", "may", "iyun", "iyul", "avg", "sen", "okt", "noy", "dek"],
    ru: ["янв", "фев", "мар", "апр", "мая", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"],
    en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  };
  const d = new Date(date);
  const m = (months[locale] ?? months.uz)[d.getMonth()];
  return locale === "en" ? `${m} ${d.getDate()}, ${d.getFullYear()}` : `${d.getDate()} ${m} ${d.getFullYear()}`;
}

export function timeAgo(iso: string) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return "hozirgina";
  if (s < 3600) return `${Math.floor(s / 60)} daqiqa oldin`;
  if (s < 86400) return `${Math.floor(s / 3600)} soat oldin`;
  if (s < 86400 * 30) return `${Math.floor(s / 86400)} kun oldin`;
  return formatDate(iso);
}

export const initials = (name: string) =>
  name.split(/\s+/).filter((w) => /^\p{L}/u.test(w)).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("") || "?";

export const slugify = (s: string) =>
  s.toLowerCase().replace(/[ʻʼ'`’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) +
  "-" + Math.random().toString(36).slice(2, 7);

/** Only allow https links in user content. */
export const safeUrl = (u: string | null | undefined) => {
  if (!u) return null;
  try { const x = new URL(u); return x.protocol === "https:" ? x.toString() : null; } catch { return null; }
};
