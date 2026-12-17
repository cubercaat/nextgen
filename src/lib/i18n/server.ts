import "server-only";
import { cookies } from "next/headers";
import { dictionaries } from "./dictionaries";
import type { Locale } from "@/types";

export async function getLocale(): Promise<Locale> {
  const v = (await cookies()).get("ng_locale")?.value;
  return v === "ru" || v === "en" ? v : "uz";
}
export async function getDict() {
  const locale = await getLocale();
  return { locale, t: dictionaries[locale] };
}
