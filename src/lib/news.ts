import "server-only";
import { XMLParser } from "fast-xml-parser";

export type NewsCategory = "ai" | "tech" | "uz" | "security" | "world";
export interface NewsItem { id: string; title: string; url: string; source: string; category: NewsCategory; published: string | null; summary: string | null }

/** Publisher RSS feeds. We show only headline, a short excerpt and a link back to the original article. */
const FEEDS: { source: string; url: string; category: NewsCategory }[] = [
  { source: "OpenAI", url: "https://openai.com/news/rss.xml", category: "ai" },
  { source: "The Verge · AI", url: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml", category: "ai" },
  { source: "TechCrunch · AI", url: "https://techcrunch.com/category/artificial-intelligence/feed/", category: "ai" },
  { source: "TechCrunch", url: "https://techcrunch.com/feed/", category: "tech" },
  { source: "Hacker News", url: "https://hnrss.org/frontpage?points=150", category: "tech" },
  { source: "The Verge", url: "https://www.theverge.com/rss/index.xml", category: "tech" },
  { source: "Kun.uz", url: "https://kun.uz/news/rss", category: "uz" },
  { source: "Gazeta.uz", url: "https://www.gazeta.uz/uz/rss/", category: "uz" },
  { source: "Daryo.uz", url: "https://daryo.uz/feed/", category: "uz" },
  { source: "The Hacker News", url: "https://feeds.feedburner.com/TheHackersNews", category: "security" },
  { source: "BleepingComputer", url: "https://www.bleepingcomputer.com/feed/", category: "security" },
  { source: "BBC O'zbek", url: "https://feeds.bbci.co.uk/uzbek/rss.xml", category: "world" },
];

export const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@_", textNodeName: "#text" });
export const text = (v: unknown): string => typeof v === "string" ? v : typeof v === "number" ? String(v) : v && typeof v === "object" && "#text" in v ? String((v as Record<string, unknown>)["#text"]) : "";
export const clean = (s: string, max: number) => {
  const t = s.replace(/<!\[CDATA\[|\]\]>/g, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/\s+/g, " ").trim();
  return t.length > max ? t.slice(0, max - 1).trimEnd() + "…" : t;
};
export const httpsOnly = (u: string) => { try { const x = new URL(u); return x.protocol === "https:" ? x.toString() : null; } catch { return null; } };

async function readFeed(f: (typeof FEEDS)[number]): Promise<NewsItem[]> {
  try {
    const r = await fetch(f.url, { headers: { "User-Agent": "NEXTGEN news reader (+https://nextgen-eight-chi.vercel.app)" }, next: { revalidate: 1800 }, signal: AbortSignal.timeout(6000) });
    if (!r.ok) return [];
    const doc = parser.parse(await r.text());
    const rss = doc?.rss?.channel?.item; const atom = doc?.feed?.entry;
    const raw = ([] as unknown[]).concat(rss ?? atom ?? []).slice(0, 12) as Record<string, unknown>[];
    return raw.map((it) => {
      const link = atom ? (Array.isArray(it.link) ? (it.link as Record<string, string>[]).find((l) => !l["@_rel"] || l["@_rel"] === "alternate")?.["@_href"] : (it.link as Record<string, string>)?.["@_href"]) : text(it.link);
      const url = httpsOnly(String(link ?? "").trim());
      const title = clean(text(it.title), 180);
      if (!url || !title) return null;
      const date = text(it.pubDate) || text(it.published) || text(it.updated) || text(it["dc:date"]);
      const d = date ? new Date(date) : null;
      return { id: url, title, url, source: f.source, category: f.category, published: d && !isNaN(+d) ? d.toISOString() : null,
        summary: clean(text(it.description) || text(it.summary), 170) || null } satisfies NewsItem;
    }).filter(Boolean) as NewsItem[];
  } catch { return []; }
}

export async function getNews(category?: NewsCategory, limit = 60): Promise<NewsItem[]> {
  const feeds = FEEDS.filter((f) => !category || f.category === category);
  const all = (await Promise.all(feeds.map(readFeed))).flat();
  const seen = new Set<string>();
  return all.filter((n) => (seen.has(n.url) ? false : (seen.add(n.url), true)))
    .sort((a, b) => (b.published ?? "").localeCompare(a.published ?? "")).slice(0, limit);
}
