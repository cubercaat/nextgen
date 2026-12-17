"use client";
import * as React from "react";
import Link from "next/link";
import { Bookmark, MapPin, Wifi, Building2, Sparkles } from "lucide-react";
import { useActionToast } from "@/components/ui/toast";
import { DeadlineBadge, SponsoredBadge, VerificationBadge } from "@/components/ui/badges";
import { oppTypeLabel } from "@/lib/i18n/labels";
import { cn } from "@/lib/utils";
import { toggleBookmark } from "./actions";
import type { Opportunity } from "@/types";

const TYPE_TINT: Record<string, string> = {
  scholarship: "from-brand-100 to-white", internship: "from-sky-100 to-white", hackathon: "from-violet-100 to-white",
  accelerator: "from-amber-100 to-white", course: "from-emerald-100 to-white", competition: "from-rose-100 to-white",
};

export function BookmarkButton({ id, initial, className }: { id: string; initial: boolean; className?: string }) {
  const [on, setOn] = React.useState(initial);
  const [pending, start] = React.useTransition();
  const show = useActionToast();
  return (
    <button type="button" aria-pressed={on} aria-label={on ? "Saqlanganlardan olish" : "Saqlash"} disabled={pending}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); const next = !on; setOn(next);
        start(async () => { const r = await toggleBookmark(id, next); if (!show(r)) setOn(!next); }); }}
      className={cn("grid h-9 w-9 place-items-center rounded-xl border transition", on ? "border-brand-200 bg-brand-50 text-brand-700" : "border-line bg-white text-ink-faint hover:text-ink", className)}>
      <Bookmark className={cn("h-4 w-4", on && "fill-current")} />
    </button>
  );
}

export function OpportunityCard({ o, saved, reasons }: { o: Opportunity; saved: boolean; reasons?: string[] }) {
  return (
    <Link href={`/opportunities/${o.slug}`} className="card card-hover group flex flex-col overflow-hidden">
      <div className={cn("relative h-24 bg-gradient-to-br px-5 pt-4", TYPE_TINT[o.type] ?? "from-slate-100 to-white")}>
        <div className="flex items-start justify-between">
          <span className="rounded-md bg-white/80 px-2 py-0.5 text-xs font-medium text-ink-soft ring-1 ring-black/5 backdrop-blur">{oppTypeLabel(o.type)}</span>
          <BookmarkButton id={o.id} initial={saved} />
        </div>
        <span className="absolute -bottom-5 left-5 grid h-11 w-11 place-items-center rounded-xl bg-white text-base font-bold text-brand-700 shadow-lift ring-1 ring-line">
          {o.organization_name.charAt(0)}
        </span>
      </div>
      <div className="flex flex-1 flex-col px-5 pb-5 pt-8">
        <h3 className="line-clamp-2 text-[15px] font-semibold leading-snug group-hover:text-brand-800">{o.title}</h3>
        <p className="mt-1 flex items-center gap-1.5 truncate text-sm text-ink-muted"><Building2 className="h-3.5 w-3.5 shrink-0" />{o.organization_name}</p>
        <p className="mt-3 line-clamp-2 text-sm text-ink-muted">{o.summary}</p>
        {reasons && reasons.length > 0 && (
          <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-brand-700"><Sparkles className="h-3.5 w-3.5" />{reasons.slice(0, 2).join(" · ")}</p>
        )}
        <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-4">
          <DeadlineBadge date={o.deadline} />
          <VerificationBadge v={o.verification} at={o.last_verified_at} />
          {o.is_sponsored && <SponsoredBadge />}
          <span className="ml-auto flex items-center gap-1 text-xs text-ink-faint">
            {o.is_online ? <><Wifi className="h-3.5 w-3.5" />Onlayn</> : o.city ? <><MapPin className="h-3.5 w-3.5" />{o.city}</> : null}
          </span>
        </div>
      </div>
    </Link>
  );
}
