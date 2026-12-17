import { ArrowUpRight, Award } from "lucide-react";
import { Avatar, Badge } from "@/components/ui";
import { LEVEL_LABEL } from "@/lib/i18n/labels";
import type { PortfolioView } from "@/lib/data/portfolio";

export function PortfolioBody({ p }: { p: PortfolioView }) {
  return (
    <div className="space-y-6">
      <div className="card flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
        <Avatar name={p.name} size={72} />
        <div><h1 className="text-2xl font-semibold tracking-tight">{p.name}</h1>{p.headline && <p className="mt-1 text-ink-muted">{p.headline}</p>}
          {p.bio && <p className="mt-3 max-w-2xl text-[15px] text-ink-soft">{p.bio}</p>}</div>
      </div>
      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <div className="card h-fit p-6"><p className="eyebrow">Ko'nikmalar</p>
          <div className="mt-3 flex flex-wrap gap-1.5">{p.skills.map((s) => <Badge key={s.skill} tone="brand" title={LEVEL_LABEL[s.level as keyof typeof LEVEL_LABEL]}>{s.skill}</Badge>)}</div>
          {p.languages.length > 0 && <><p className="eyebrow mt-6">Tillar</p><p className="mt-2 text-sm">{p.languages.map((l) => l.toUpperCase()).join(" · ")}</p></>}
        </div>
        <div className="space-y-3">
          <p className="eyebrow">Loyihalar va dalillar</p>
          {p.projects.length ? p.projects.map((x) => (
            <div key={x.title} className="card flex items-start justify-between gap-4 p-5">
              <div><div className="flex items-center gap-2"><Badge>{x.source}</Badge></div>
                <p className="mt-2 font-semibold">{x.title}</p>{x.description && <p className="mt-1 text-sm text-ink-muted">{x.description}</p>}
                {x.evidence && <a href={x.evidence} target={x.evidence.startsWith("/") ? undefined : "_blank"} rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-brand-700 hover:underline">Dalil<ArrowUpRight className="h-3.5 w-3.5" /></a>}</div>
              {x.score !== null && <div className="shrink-0 text-right"><Award className="ml-auto h-5 w-5 text-brand-600" /><p className="text-xl font-semibold">{x.score}</p><p className="text-[11px] text-ink-faint">mentor bahosi</p></div>}
            </div>
          )) : <p className="text-sm text-ink-muted">Hali loyiha yo'q.</p>}
        </div>
      </div>
    </div>
  );
}
