import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Info } from "lucide-react";
import { Badge, Card } from "@/components/ui";
import { DemoBadge, ReviewBadge } from "@/components/ui/badges";
import { ReportButton } from "@/features/community/report-button";
import { getPublication, listResearch } from "@/lib/data/openlab";
import { formatDate } from "@/lib/utils";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getPublication((await params).slug);
  if (!p) notFound();
  const project = p.project_id ? (await listResearch()).find((r) => r.id === p.project_id) : null;
  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/openlab/publications" className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink"><ArrowLeft className="h-4 w-4" />Kutubxona</Link>
      <Card className="p-6 sm:p-10">
        <div className="flex flex-wrap gap-1.5"><ReviewBadge state={p.review} />{p.is_demo && <DemoBadge />}</div>
        <h1 className="mt-4 font-serif text-[28px] font-semibold leading-tight tracking-tight">{p.title}</h1>
        <p className="mt-3 text-sm text-ink-muted">{p.authors.join(", ")} · {formatDate(p.published_at)}{project && <> · Loyiha: <Link href={`/openlab/projects/${project.slug}`} className="text-brand-700 hover:underline">{project.title}</Link></>}</p>
        <div className={`mt-6 flex gap-3 rounded-xl p-4 text-sm ${p.review === "mentor_reviewed" ? "bg-brand-50 text-brand-800" : "bg-amber-50 text-amber-800"}`}><Info className="h-5 w-5 shrink-0" />
          {p.review === "mentor_reviewed" ? `Mentor ko'rigidan o'tgan${p.reviewer_name ? ` (${p.reviewer_name})` : ""}. Bu jurnal tomonidan peer-review qilingan maqola emas.` : "Ko'rilmagan nashr. Xulosalar mustaqil tekshirilmagan — ehtiyotkorlik bilan foydalaning."}</div>
        <section className="mt-8"><h2 className="eyebrow">Annotatsiya</h2><p className="mt-2 text-[16px] leading-relaxed text-ink-soft">{p.abstract}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">{p.keywords.map((k) => <Badge key={k}>{k}</Badge>)}</div></section>
        <section className="mt-8"><h2 className="eyebrow">Metodologiya</h2><p className="mt-2 whitespace-pre-line leading-relaxed text-ink-soft">{p.methodology}</p></section>
        <section className="mt-8"><h2 className="eyebrow">Natijalar</h2><p className="mt-2 whitespace-pre-line leading-relaxed text-ink-soft">{p.results}</p></section>
        <section className="mt-8 border-t border-line pt-6"><h2 className="eyebrow">Adabiyotlar</h2>
          {p.references_list.length ? <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-ink-soft">{p.references_list.map((r) => <li key={r}>{r}</li>)}</ol> : <p className="mt-2 text-sm text-ink-muted">Ko'rsatilmagan.</p>}</section>
      </Card>
      <div className="mt-4 flex justify-center"><ReportButton targetType="publication" targetId={p.id} /></div>
    </div>
  );
}
