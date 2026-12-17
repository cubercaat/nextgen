import Link from "next/link";
import { ArrowLeft, Radio } from "lucide-react";
import { PageHeader } from "@/components/ui";
import { LiveCard, LiveEmpty } from "@/features/opportunities/live-card";
import { requireViewer } from "@/lib/session";
import { DIRECTIONS, directionsOf, type Direction } from "@/lib/directions";
import { filterLive, getLiveOpps, LIVE_TYPES } from "@/lib/live-opps";
import { cn } from "@/lib/utils";

export const metadata = { title: "Grant, hakaton va chegirmalar" };
export const revalidate = 3600;

export default async function Page({ searchParams }: { searchParams: Promise<{ type?: string; dir?: string }> }) {
  const sp = await searchParams;
  const { profile } = await requireViewer();
  const mine = directionsOf(profile);
  const dirParam = sp.dir ?? (mine.length ? "mine" : "all");
  const dirs: Direction[] | undefined = dirParam === "mine" ? mine : dirParam === "all" ? undefined : DIRECTIONS.some((d) => d.key === dirParam) ? [dirParam as Direction] : undefined;
  const type = LIVE_TYPES.some((t) => t.type === sp.type) ? sp.type : undefined;
  const all = await getLiveOpps();
  const items = filterLive(all, { type, dirs });
  const q = (p: Record<string, string | undefined>) => {
    const u = new URLSearchParams(); const m = { type, dir: dirParam, ...p };
    for (const [k, v] of Object.entries(m)) if (v) u.set(k, v);
    return `/opportunities/live?${u}`;
  };
  return (
    <>
      <Link href="/opportunities" className="mb-3 inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink"><ArrowLeft className="h-4 w-4" />Imkoniyatlar</Link>
      <PageHeader title="Grant, hakaton va chegirmalar"
        subtitle="Internetdagi haqiqiy e'lonlar: Opportunity Desk, Devpost, CTFtime va rasmiy talaba dasturlari. Har soatda yangilanadi. Ariza har doim rasmiy saytda topshiriladi." />

      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="mr-1 text-sm font-medium text-ink-muted">Yo'nalish:</span>
        <Link href={q({ dir: "mine" })} className={cn("chip", dirParam === "mine" && "chip-active")}>Mening yo'nalishim</Link>
        <Link href={q({ dir: "all" })} className={cn("chip", dirParam === "all" && "chip-active")}>Hammasi</Link>
        {DIRECTIONS.map((d) => <Link key={d.key} href={q({ dir: d.key })} className={cn("chip", dirParam === d.key && "chip-active")}>{d.label}</Link>)}
      </div>
      {dirParam === "mine" && (
        <p className="mb-3 text-sm text-ink-muted">
          {mine.length ? <>Profilingiz bo'yicha: <b className="text-ink-soft">{mine.map((d) => DIRECTIONS.find((x) => x.key === d)?.label).join(", ")}</b>. </> : "Profilingizda ko'nikma yoki maqsad yo'q, shuning uchun hammasi ko'rsatilyapti. "}
          <Link href="/settings" className="font-semibold text-brand-700">Ko'nikmalarni yangilash</Link>
        </p>
      )}
      <div className="-mx-4 mb-5 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
        <Link href={q({ type: "" })} className={cn("chip shrink-0", !type && "chip-active")}>Barcha turlar</Link>
        {LIVE_TYPES.map((t) => <Link key={t.type} href={q({ type: t.type })} className={cn("chip shrink-0", type === t.type && "chip-active")}>{t.label}</Link>)}
      </div>

      <p className="mb-4 flex items-center gap-2 text-sm text-ink-muted"><Radio className="h-4 w-4 text-brand-600" />{items.length} ta e'lon</p>
      {items.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{items.map((o) => <LiveCard key={o.id} o={o} />)}</div>
      ) : <LiveEmpty href="/opportunities/live?dir=all" />}
    </>
  );
}
