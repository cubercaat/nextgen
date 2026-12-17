import { NextResponse } from "next/server";
import { getNews, type NewsCategory } from "@/lib/news";

export const revalidate = 1800;

/** Public headlines feed (titles + links only). Also handy to check which sources respond. */
export async function GET(req: Request) {
  const c = new URL(req.url).searchParams.get("c") as NewsCategory | null;
  const items = await getNews(c && ["ai", "tech", "security", "uz", "world"].includes(c) ? c : undefined, 40);
  const bySource = items.reduce<Record<string, number>>((m, n) => ((m[n.source] = (m[n.source] ?? 0) + 1), m), {});
  return NextResponse.json({ count: items.length, bySource, items: items.map(({ title, url, source, published }) => ({ title, url, source, published })) });
}
