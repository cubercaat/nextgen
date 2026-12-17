import "server-only";
import { clean, httpsOnly, parser, text } from "@/lib/news";
import { matchDirections, type Direction } from "@/lib/directions";

/**
 * Real, current opportunities pulled from public sources (no scraping of private data):
 *  - Opportunity Desk RSS: scholarships, grants, fellowships, competitions, internships, trainings
 *  - Devpost public hackathon listing
 *  - CTFtime public API: cybersecurity CTF competitions
 *  - A small curated list of official student discount programmes
 * We only show title, short summary, dates and a link to the original page.
 */
export type LiveType = "scholarship" | "grant" | "fellowship" | "internship" | "competition" | "training" | "hackathon" | "ctf" | "discount";

export const LIVE_TYPES: { type: LiveType; label: string }[] = [
  { type: "grant", label: "Grantlar" },
  { type: "scholarship", label: "Stipendiyalar" },
  { type: "fellowship", label: "Fellowship" },
  { type: "internship", label: "Amaliyot" },
  { type: "hackathon", label: "Hakatonlar" },
  { type: "ctf", label: "CTF musobaqalar" },
  { type: "competition", label: "Tanlovlar" },
  { type: "training", label: "Kurs va treninglar" },
  { type: "discount", label: "Talaba chegirmalari" },
];
export const liveTypeLabel = (t: LiveType) => LIVE_TYPES.find((x) => x.type === t)?.label ?? t;

export interface LiveOpp {
  id: string; title: string; url: string; source: string; type: LiveType;
  summary: string | null; deadline: string | null; starts: string | null;
  location: string | null; prize: string | null; tags: string[]; directions: Direction[]; published: string | null;
}

const UA = { "User-Agent": "NEXTGEN opportunities reader (+https://nextgen-eight-chi.vercel.app)", Accept: "application/json, application/rss+xml, text/xml;q=0.9, */*;q=0.8" };
const iso = (s: string | null | undefined) => { if (!s) return null; const d = new Date(s); return isNaN(+d) ? null : d.toISOString(); };

/* ---------- Opportunity Desk ---------- */
const OD_TYPE: [RegExp, LiveType][] = [
  [/scholarship/i, "scholarship"], [/grant|funding/i, "grant"], [/fellowship/i, "fellowship"], [/internship|traineeship/i, "internship"],
  [/competition|award|prize|challenge/i, "competition"], [/hackathon/i, "hackathon"], [/training|conference|workshop|course|summit|programme|program/i, "training"],
];
const OD_FEEDS = ["https://opportunitydesk.org/feed/", "https://opportunitydesk.org/feed/?paged=2", "https://opportunitydesk.org/feed/?paged=3",
  "https://opportunitydesk.org/category/scholarships/feed/", "https://opportunitydesk.org/category/grants/feed/", "https://opportunitydesk.org/category/competitions/feed/"];
async function odFeed(url: string): Promise<Record<string, unknown>[]> {
  try {
    const r = await fetch(url, { headers: UA, next: { revalidate: 3600 }, signal: AbortSignal.timeout(7000) });
    if (!r.ok) return [];
    return ([] as Record<string, unknown>[]).concat(parser.parse(await r.text())?.rss?.channel?.item ?? []);
  } catch { return []; }
}
async function opportunityDesk(): Promise<LiveOpp[]> {
  try {
    const items = (await Promise.all(OD_FEEDS.map(odFeed))).flat();
    return items.slice(0, 120).flatMap((it) => {
      const url = httpsOnly(text(it.link).trim()); const title = clean(text(it.title), 180);
      if (!url || !title) return [];
      const cats = ([] as unknown[]).concat(it.category ?? []).map((c) => text(c)).filter(Boolean);
      if (cats.some((c) => /^jobs?$/i.test(c)) || /\bjobs?\b|hiring|vacancy/i.test(title)) return [];
      const hay = `${title} ${cats.join(" ")}`;
      const type = OD_TYPE.find(([re]) => re.test(cats.join(" ")))?.[1] ?? OD_TYPE.find(([re]) => re.test(title))?.[1] ?? "training";
      const body = text(it["content:encoded"]) || text(it.description);
      const dl = body.replace(/<[^>]+>/g, " ").match(/Deadline:?\s*(?:is\s*)?([A-Z][a-z]+\.?\s+\d{1,2},?\s+\d{4}|\d{1,2}\s+[A-Z][a-z]+,?\s+\d{4})/);
      return [{ id: url, title, url, source: "Opportunity Desk", type, summary: clean(text(it.description), 200) || null,
        deadline: iso(dl?.[1]), starts: null, location: cats.find((c) => /^(Europe|Asia|Africa|America|Global|Worldwide|Online)$/i.test(c)) ?? null,
        prize: /funded/i.test(title) ? "To'liq moliyalashtirilgan" : null, tags: cats.slice(0, 4), directions: matchDirections(hay + " " + body.slice(0, 600)),
        published: iso(text(it.pubDate)) } satisfies LiveOpp];
    });
  } catch { return []; }
}

/* ---------- Devpost hackathons ---------- */
async function devpost(): Promise<LiveOpp[]> {
  try {
    const pages = await Promise.all([1, 2].map(async (page) => {
      const r = await fetch(`https://devpost.com/api/hackathons?status[]=open&status[]=upcoming&order_by=deadline&page=${page}`, { headers: UA, next: { revalidate: 3600 }, signal: AbortSignal.timeout(7000) });
      return r.ok ? ((await r.json())?.hackathons ?? []) as Record<string, unknown>[] : [];
    }));
    return pages.flat().flatMap((h) => {
      const url = httpsOnly(String(h.url ?? "")); const title = clean(String(h.title ?? ""), 160);
      if (!url || !title) return [];
      const themes = ((h.themes as { name: string }[] | undefined) ?? []).map((t) => t.name);
      const period = String(h.submission_period_dates ?? "");
      const [startPart = "", endRaw = ""] = period.split(" - ");
      const year = (period.match(/\d{4}/g) ?? []).pop() ?? String(new Date().getFullYear());
      let end = endRaw || startPart;
      if (/^\d/.test(end)) end = `${startPart.split(" ")[0]} ${end}`; // "Dec 02 - 17, 2026" → "Dec 17, 2026"
      if (!/\d{4}/.test(end)) end = `${end}, ${year}`;
      const endIso = iso(end);
      const loc = (h.displayed_location as { location?: string } | undefined)?.location ?? null;
      const prize = clean(String(h.prize_amount ?? ""), 40).replace(/\s/g, "");
      return [{ id: url, title, url, source: "Devpost", type: "hackathon" as const,
        summary: [period && `Topshirish: ${period}`, loc].filter(Boolean).join(" · ") || null, deadline: endIso, starts: null,
        location: loc, prize: prize && /[1-9]/.test(prize) ? `${prize} sovrin` : null, tags: themes.slice(0, 4),
        directions: matchDirections(`${title} ${themes.join(" ")}`).concat(themes.length ? [] : ["dev"]), published: null } satisfies LiveOpp];
    });
  } catch { return []; }
}

/* ---------- CTFtime ---------- */
async function ctftime(): Promise<LiveOpp[]> {
  try {
    const now = Math.floor(Date.now() / 1000);
    const r = await fetch(`https://ctftime.org/api/v1/events/?limit=40&start=${now}&finish=${now + 60 * 86400}`, { headers: UA, next: { revalidate: 3600 }, signal: AbortSignal.timeout(7000) });
    if (!r.ok) return [];
    const list = (await r.json()) as Record<string, unknown>[];
    return list.flatMap((e) => {
      const url = httpsOnly(String(e.url || e.ctftime_url || "")) ?? httpsOnly(String(e.ctftime_url ?? ""));
      const title = clean(String(e.title ?? ""), 140);
      if (!url || !title) return [];
      const onsite = Boolean(e.onsite);
      const weight = Number(e.weight ?? 0);
      return [{ id: `ctf-${e.id}`, title, url, source: "CTFtime", type: "ctf" as const,
        summary: [String(e.format ?? ""), onsite ? String(e.location || "Joyida") : "Onlayn", weight ? `Reyting og'irligi ${weight.toFixed(1)}` : ""].filter(Boolean).join(" · "),
        deadline: null, starts: iso(String(e.start ?? "")), location: onsite ? String(e.location || "") || null : "Online", prize: null,
        tags: [String(e.format ?? "CTF")], directions: ["security"], published: null } satisfies LiveOpp];
    });
  } catch { return []; }
}

/* ---------- Official student discount programmes (curated, links to official pages) ---------- */
const PERKS: Omit<LiveOpp, "id" | "type" | "deadline" | "starts" | "published" | "prize">[] = [
  { title: "GitHub Student Developer Pack", url: "https://education.github.com/pack", source: "GitHub", summary: "Talabalar uchun bepul dasturchi vositalari to'plami: Copilot, domenlar, bulut kreditlari va boshqalar. Talabalik tasdig'i kerak.", location: "Online", tags: ["Bepul"], directions: ["dev", "ai", "security"] },
  { title: "JetBrains — talabalar uchun bepul litsenziya", url: "https://www.jetbrains.com/community/education/", source: "JetBrains", summary: "IntelliJ IDEA, PyCharm, WebStorm va boshqa IDE'lar talabalar uchun bepul. Universitet emaili yoki ISIC bilan.", location: "Online", tags: ["Bepul"], directions: ["dev", "ai"] },
  { title: "Azure for Students", url: "https://azure.microsoft.com/free/students", source: "Microsoft", summary: "Talabalar uchun kredit karta talab qilinmaydigan bepul Azure kreditlari va xizmatlari.", location: "Online", tags: ["Bulut"], directions: ["dev", "ai", "security"] },
  { title: "Figma for Education", url: "https://www.figma.com/education/", source: "Figma", summary: "Talaba va o'qituvchilar uchun Figma'ning pulli rejasi bepul.", location: "Online", tags: ["Bepul"], directions: ["design"] },
  { title: "Notion for Education", url: "https://www.notion.com/product/notion-for-education", source: "Notion", summary: "Universitet emaili bilan Notion Plus rejasi bepul.", location: "Online", tags: ["Bepul"], directions: ["business", "social", "dev"] },
  { title: "AWS Educate", url: "https://aws.amazon.com/education/awseducate/", source: "Amazon", summary: "Bulut texnologiyalari bo'yicha bepul kurslar va amaliy laboratoriyalar, kredit karta shart emas.", location: "Online", tags: ["Kurs"], directions: ["dev", "ai", "security"] },
  { title: "Autodesk Education", url: "https://www.autodesk.com/education/edu-software/overview", source: "Autodesk", summary: "AutoCAD, Fusion, Maya va boshqa dasturlar talabalar uchun bepul ta'lim litsenziyasi bilan.", location: "Online", tags: ["Bepul"], directions: ["design", "science"] },
  { title: "Unity Student", url: "https://unity.com/products/unity-student", source: "Unity", summary: "O'yin va 3D ishlab chiqish uchun Unity talabalar rejasi bepul.", location: "Online", tags: ["Bepul"], directions: ["dev", "design"] },
  { title: "Hack The Box Academy — talaba tarifi", url: "https://academy.hackthebox.com/", source: "Hack The Box", summary: "Kiberxavfsizlik kurslari uchun universitet emaili bilan arzonlashtirilgan talaba obunasi. Shartlarini rasmiy saytda tekshiring.", location: "Online", tags: ["Chegirma"], directions: ["security"] },
];
const perks = (): LiveOpp[] => PERKS.map((p) => ({ ...p, id: p.url, type: "discount", deadline: null, starts: null, published: null, prize: null }));

/* ---------- Public API ---------- */
export async function getLiveOpps(): Promise<LiveOpp[]> {
  const [od, dp, ctf] = await Promise.all([opportunityDesk(), devpost(), ctftime()]);
  const now = Date.now();
  const all = [...od, ...dp, ...ctf, ...perks()].filter((o) => !o.deadline || +new Date(o.deadline) >= now - 86400000);
  const seen = new Set<string>();
  return all.filter((o) => (seen.has(o.id) ? false : (seen.add(o.id), true)));
}

/** Sort: soonest date first, undated last. */
export function sortLive(list: LiveOpp[]): LiveOpp[] {
  const key = (o: LiveOpp) => o.deadline ?? o.starts ?? (o.type === "discount" ? "9999" : o.published ? "9990" : "9995");
  return [...list].sort((a, b) => key(a).localeCompare(key(b)));
}

export function filterLive(list: LiveOpp[], opts: { type?: string; dirs?: Direction[] }): LiveOpp[] {
  let out = list;
  if (opts.type) out = out.filter((o) => o.type === opts.type);
  if (opts.dirs?.length) out = out.filter((o) => o.directions.some((d) => opts.dirs!.includes(d)));
  return sortLive(out);
}
