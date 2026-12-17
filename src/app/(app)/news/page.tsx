import Link from "next/link";
import { Card, PageHeader } from "@/components/ui";
import { NewsList } from "@/features/social/widgets";
import { getNews, type NewsCategory, type NewsItem } from "@/lib/news";
import { requireViewer } from "@/lib/session";
import { directionsOf, type Direction } from "@/lib/directions";
import { cn } from "@/lib/utils";

export const metadata = { title: "Yangiliklar" };
export const revalidate = 1800;
const DIR_CATS: Record<Direction, NewsCategory[]> = { security: ["security"], ai: ["ai"], dev: ["tech"], design: ["tech"], business: ["tech", "uz"], science: ["ai", "tech"], social: ["uz"] };
const TABS: [string, string][] = [["mine", "Mening yo'nalishim"], ["", "Hammasi"], ["ai", "Sun'iy intellekt"], ["tech", "Texnologiya"], ["security", "Kiberxavfsizlik"], ["uz", "O'zbekiston"], ["world", "Dunyo"]];

export default async function Page({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  const { c } = await searchParams;
  const { profile } = await requireViewer();
  const tab = c === undefined ? "mine" : c;
  const cat = (["ai", "tech", "security", "uz", "world"].includes(tab) ? tab : undefined) as NewsCategory | undefined;
  let items: NewsItem[];
  if (tab === "mine") {
    const cats = [...new Set(directionsOf(profile).flatMap((d) => DIR_CATS[d]))];
    items = cats.length ? (await Promise.all(cats.map((x) => getNews(x, 40)))).flat().sort((a, b) => (b.published ?? "").localeCompare(a.published ?? "")).slice(0, 60) : await getNews(undefined, 60);
  } else items = await getNews(cat, 60);
  return (
    <>
      <PageHeader title="Yangiliklar" subtitle="Yo'nalishingiz bo'yicha: AI, texnologiya, kiberxavfsizlik, O'zbekiston va dunyo. Har 30 daqiqada yangilanadi." />
      <div className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {TABS.map(([k, l]) => <Link key={k} href={k === "mine" ? "/news" : `/news?c=${k}`} className={cn("chip shrink-0", tab === k && "chip-active")}>{l}</Link>)}
      </div>
      <Card className="p-5 sm:p-6"><NewsList items={items} /></Card>
      <p className="mt-4 text-xs text-ink-faint">Sarlavhalar nashrlarning ochiq RSS lentalaridan olinadi. To'liq matn manba saytida — NEXTGEN maqolalarni ko'chirmaydi.</p>
    </>
  );
}
