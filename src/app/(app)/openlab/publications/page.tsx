import Link from "next/link";
import { BookOpen, PenLine } from "lucide-react";
import { Badge, EmptyState, LinkButton } from "@/components/ui";
import { DemoBadge, ReviewBadge } from "@/components/ui/badges";
import { listPublications } from "@/lib/data/openlab";
import { cn, formatDate } from "@/lib/utils";

export const metadata = { title: "Nashrlar" };
const KIND: Record<string, string> = { report: "Tadqiqot hisoboti", poster: "Ilmiy poster", data_analysis: "Ma'lumot tahlili", documentation: "Loyiha hujjati", summary: "Qisqa xulosa" };

export default async function Page({ searchParams }: { searchParams: Promise<{ reviewed?: string; q?: string }> }) {
  const sp = await searchParams;
  const items = await listPublications({ reviewed: sp.reviewed, q: sp.q });
  return (
    <>
      <div className="mb-5 flex items-end justify-between gap-4">
        <div><h1 className="text-2xl font-semibold tracking-tight">Nashrlar kutubxonasi</h1>
          <p className="mt-1 text-sm text-ink-muted">Talabalar tadqiqot natijalari. Bu nashrlar ilmiy jurnallardagi “peer-reviewed” maqolalar emas.</p></div>
        <LinkButton href="/openlab/publications/new"><PenLine className="h-4 w-4" /><span className="hidden sm:inline">Nashr qilish</span></LinkButton>
      </div>
      <div className="mb-5 flex gap-2">
        {[["", "Hammasi"], ["1", "Mentor ko'rigidan o'tgan"], ["0", "Ko'rilmagan"]].map(([v, l]) => (
          <Link key={v} href={v ? `/openlab/publications?reviewed=${v}` : "/openlab/publications"} className={cn("chip", (sp.reviewed ?? "") === v && "chip-active")}>{l}</Link>))}
      </div>
      {items.length ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {items.map((p) => (
            <Link key={p.id} href={`/openlab/publications/${p.slug}`} className="card card-hover flex flex-col p-6">
              <div className="flex flex-wrap items-center gap-1.5"><ReviewBadge state={p.review} /><Badge>{KIND[p.kind]}</Badge>{p.is_demo && <DemoBadge />}</div>
              <h3 className="mt-3 font-serif text-lg font-semibold leading-snug">{p.title}</h3>
              <p className="mt-2 line-clamp-3 text-sm text-ink-muted">{p.abstract}</p>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4 text-xs text-ink-muted"><span>{p.authors.join(", ")}</span><span>{formatDate(p.published_at)}</span></div>
            </Link>
          ))}
        </div>
      ) : <EmptyState icon={<BookOpen />} title="Nashr topilmadi" />}
    </>
  );
}
