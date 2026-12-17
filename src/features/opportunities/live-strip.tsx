import Link from "next/link";
import { ArrowRight, Radio } from "lucide-react";
import { LiveCard } from "./live-card";
import { DIRECTIONS, directionsOf } from "@/lib/directions";
import { filterLive, getLiveOpps } from "@/lib/live-opps";
import type { Profile } from "@/types";

/** "Sizning yo'nalishingiz bo'yicha" — real, live opportunities matched to the user's field. */
export async function LiveStrip({ profile, limit = 6, title = "Sizning yo'nalishingiz bo'yicha yangi e'lonlar" }: { profile: Profile; limit?: number; title?: string }) {
  const mine = directionsOf(profile);
  const all = await getLiveOpps();
  let items = filterLive(all, { dirs: mine.length ? mine : undefined }).filter((o) => o.type !== "discount");
  if (items.length < limit) items = [...items, ...filterLive(all, {}).filter((o) => o.type !== "discount" && !items.includes(o))];
  items = items.slice(0, limit);
  if (!items.length) return null;
  const label = mine.length ? mine.slice(0, 3).map((d) => DIRECTIONS.find((x) => x.key === d)?.label).join(", ") : "barcha yo'nalishlar";
  return (
    <section className="mb-8">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold"><Radio className="h-[18px] w-[18px] text-brand-600" />{title}</h2>
          <p className="text-sm text-ink-muted">Grantlar, stipendiyalar, hakatonlar{mine.includes("security") ? ", CTF musobaqalar" : ""} · {label}</p>
        </div>
        <Link href="/opportunities/live" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700">Barchasi va chegirmalar<ArrowRight className="h-3.5 w-3.5" /></Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{items.map((o) => <LiveCard key={o.id} o={o} />)}</div>
    </section>
  );
}
