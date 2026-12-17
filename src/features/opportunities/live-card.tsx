import Link from "next/link";
import { ArrowUpRight, CalendarClock, Gift, MapPin, Trophy } from "lucide-react";
import { cn, daysUntil, formatDate } from "@/lib/utils";
import { liveTypeLabel, type LiveOpp, type LiveType } from "@/lib/live-opps";

const TONE: Record<LiveType, string> = {
  grant: "bg-emerald-50 text-emerald-700", scholarship: "bg-sky-50 text-sky-700", fellowship: "bg-violet-50 text-violet-700",
  internship: "bg-indigo-50 text-indigo-700", competition: "bg-amber-50 text-amber-700", training: "bg-slate-100 text-slate-700",
  hackathon: "bg-fuchsia-50 text-fuchsia-700", ctf: "bg-rose-50 text-rose-700", discount: "bg-lime-50 text-lime-800",
};

export function LiveCard({ o }: { o: LiveOpp }) {
  const dl = daysUntil(o.deadline);
  const st = daysUntil(o.starts);
  return (
    <a href={o.url} target="_blank" rel="noopener noreferrer" className="card card-hover group flex h-full flex-col p-5">
      <div className="flex items-center gap-2">
        <span className={cn("rounded-md px-2 py-0.5 text-xs font-semibold", TONE[o.type])}>{liveTypeLabel(o.type)}</span>
        <span className="truncate text-xs text-ink-faint">{o.source}</span>
        <ArrowUpRight className="ml-auto h-4 w-4 shrink-0 text-ink-faint transition group-hover:text-brand-700" />
      </div>
      <h3 className="mt-3 line-clamp-2 font-semibold leading-snug group-hover:text-brand-800">{o.title}</h3>
      {o.summary && <p className="mt-1.5 line-clamp-2 text-sm text-ink-muted">{o.summary}</p>}
      <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-4 text-xs text-ink-muted">
        {o.deadline && (
          <span className={cn("inline-flex items-center gap-1 font-medium", dl !== null && dl <= 7 ? "text-rose-600" : "text-ink-soft")}>
            <CalendarClock className="h-3.5 w-3.5" />{dl !== null && dl <= 30 ? (dl <= 0 ? "Bugun tugaydi" : `${dl} kun qoldi`) : `Muddat: ${formatDate(o.deadline)}`}
          </span>
        )}
        {!o.deadline && o.starts && (
          <span className="inline-flex items-center gap-1 font-medium text-ink-soft"><CalendarClock className="h-3.5 w-3.5" />
            {st !== null && st <= 0 ? "Hozir ketmoqda" : `Boshlanadi: ${formatDate(o.starts)}`}</span>
        )}
        {o.type === "discount" && <span className="inline-flex items-center gap-1 font-medium text-lime-800"><Gift className="h-3.5 w-3.5" />Doimiy dastur</span>}
        {o.prize && <span className="inline-flex items-center gap-1"><Trophy className="h-3.5 w-3.5 text-amber-500" />{o.prize}</span>}
        {o.location && <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{o.location === "Online" ? "Onlayn" : o.location}</span>}
      </div>
    </a>
  );
}

export function LiveEmpty({ href }: { href: string }) {
  return (
    <div className="card p-6 text-center text-sm text-ink-muted">
      Hozircha bu bo'yicha e'lon topilmadi. <Link href={href} className="font-semibold text-brand-700">Barcha e'lonlarni ko'rish</Link>
    </div>
  );
}
