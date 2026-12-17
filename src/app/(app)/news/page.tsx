import Link from "next/link";
import { Card, PageHeader } from "@/components/ui";
import { NewsList } from "@/features/social/widgets";
import { getNews, type NewsCategory } from "@/lib/news";
import { cn } from "@/lib/utils";

export const metadata = { title: "Yangiliklar" };
export const revalidate = 1800;
const TABS: [NewsCategory | "", string][] = [["", "Hammasi"], ["ai", "Sun'iy intellekt"], ["tech", "Texnologiya"], ["security", "Kiberxavfsizlik"], ["uz", "O'zbekiston"], ["world", "Dunyo"]];

export default async function Page({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  const { c } = await searchParams;
  const cat = (["ai", "tech", "security", "uz", "world"].includes(c ?? "") ? c : undefined) as NewsCategory | undefined;
  const items = await getNews(cat, 60);
  return (
    <>
      <PageHeader title="Yangiliklar" subtitle="AI, texnologiya, O'zbekiston va dunyo — ishonchli manbalardan, har 30 daqiqada yangilanadi." />
      <div className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {TABS.map(([k, l]) => <Link key={k} href={k ? `/news?c=${k}` : "/news"} className={cn("chip shrink-0", (cat ?? "") === k && "chip-active")}>{l}</Link>)}
      </div>
      <Card className="p-5 sm:p-6"><NewsList items={items} /></Card>
      <p className="mt-4 text-xs text-ink-faint">Sarlavhalar nashrlarning ochiq RSS lentalaridan olinadi. To'liq matn manba saytida — NEXTGEN maqolalarni ko'chirmaydi.</p>
    </>
  );
}
