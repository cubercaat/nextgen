import Link from "next/link";
import { MapPin, Users } from "lucide-react";
import { Badge, Progress } from "@/components/ui";
import { DemoBadge } from "@/components/ui/badges";
import { RESEARCH_STATUS, regionName, researchCategoryLabel, researchRoleLabel } from "@/lib/i18n/labels";
import type { ResearchProject } from "@/types";

export function StatusBadge({ s }: { s: ResearchProject["status"] }) {
  const st = RESEARCH_STATUS.find((x) => x.value === s)!;
  return <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${st.tone}`}>{st.label}</span>;
}

export function ResearchCard({ r }: { r: ResearchProject }) {
  return (
    <Link href={`/openlab/projects/${r.slug}`} className="card card-hover group flex flex-col p-5">
      <div className="flex flex-wrap items-center gap-1.5"><StatusBadge s={r.status} /><Badge>{researchCategoryLabel(r.category)}</Badge>{r.is_demo && <DemoBadge />}</div>
      <h3 className="mt-3 line-clamp-2 font-semibold leading-snug group-hover:text-brand-800">{r.title}</h3>
      <p className="mt-1.5 line-clamp-2 text-sm text-ink-muted">{r.research_question}</p>
      {r.open_roles.length > 0 && <div className="mt-3 flex flex-wrap gap-1">{r.open_roles.slice(0, 3).map((x) => <span key={x} className="rounded-md border border-dashed border-brand-300 px-1.5 py-0.5 text-[11px] text-brand-700">+ {researchRoleLabel(x)}</span>)}</div>}
      <div className="mt-auto pt-4">
        <div className="flex items-center gap-2"><Progress value={r.progress} className="h-1.5" /><span className="text-xs text-ink-muted">{r.progress}%</span></div>
        <div className="mt-3 flex items-center justify-between text-xs text-ink-muted">
          <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{regionName(r.region_code)}</span>
          <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" />{r.members.length}</span>
        </div>
      </div>
    </Link>
  );
}
