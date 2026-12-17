import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, ArrowLeft, ArrowUpRight, BarChart3, Download, Scale } from "lucide-react";
import { Badge, Card, LinkButton, buttonClass } from "@/components/ui";
import { DemoBadge } from "@/components/ui/badges";
import { CsvPreview } from "@/features/openlab/data-preview";
import { ReportButton } from "@/features/community/report-button";
import { getDataset } from "@/lib/data/openlab";
import { researchCategoryLabel } from "@/lib/i18n/labels";
import { formatDate, safeUrl } from "@/lib/utils";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const d = await getDataset((await params).slug);
  if (!d) notFound();
  const src = safeUrl(d.source_url); const ext = safeUrl(d.external_url);
  return (
    <div>
      <Link href="/openlab/data" className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink"><ArrowLeft className="h-4 w-4" />Open Data</Link>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <Card className="p-6 sm:p-8">
            <div className="flex flex-wrap gap-1.5"><Badge>{d.format.toUpperCase()}</Badge><Badge>{researchCategoryLabel(d.category)}</Badge>{d.is_official ? <Badge tone="brand">Rasmiy manba (tekshirilgan)</Badge> : <Badge>Rasmiy maqomga ega emas</Badge>}{d.is_demo && <DemoBadge />}</div>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight">{d.title}</h1>
            <p className="mt-3 text-[15px] text-ink-soft">{d.description}</p>
            {d.is_demo && <div className="mt-5 flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"><AlertTriangle className="h-5 w-5 shrink-0" />Sintetik namuna. Bu qiymatlar haqiqiy o'lchov emas va ilmiy xulosa uchun ishlatilmaydi.</div>}
          </Card>
          {d.sample_csv ? (
            <Card className="p-6"><div className="mb-4 flex items-center justify-between"><h2 className="font-semibold">Ko'rib chiqish</h2>
              <LinkButton href={`/openlab/lab?dataset=${d.slug}`} size="sm" variant="soft"><BarChart3 className="h-4 w-4" />Laboratoriyada ochish</LinkButton></div>
              <CsvPreview csv={d.sample_csv} /></Card>
          ) : <Card className="p-6 text-sm text-ink-muted">{ext ? "Bu tashqi manba — ma'lumotlar NEXTGEN serverida saqlanmaydi. Ko'rish uchun manba sahifasiga o'ting." : "Bu format uchun brauzerda ko'rib chiqish mavjud emas. Yuklab oling."}</Card>}
        </div>
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <Card className="space-y-4 p-5">
            {ext ? <a href={ext} target="_blank" rel="noopener noreferrer" className={buttonClass("primary", "md", "w-full")}>Manbaga o'tish<ArrowUpRight className="h-4 w-4" /></a>
              : d.sample_csv ? <a href={`data:text/csv;charset=utf-8,${encodeURIComponent(d.sample_csv)}`} download={`${d.slug}.csv`} className={buttonClass("primary", "md", "w-full")}><Download className="h-4 w-4" />CSV yuklab olish</a>
              : <a href={`/api/datasets/${d.slug}/download`} className={buttonClass("primary", "md", "w-full")}><Download className="h-4 w-4" />Yuklab olish</a>}
            <dl className="space-y-3 text-sm">
              <div><dt className="text-ink-muted">Manba (atributsiya)</dt><dd className="font-medium">{src ? <a href={src} target="_blank" rel="noopener noreferrer" className="text-brand-700 hover:underline">{d.source_name}</a> : d.source_name}</dd></div>
              <div><dt className="flex items-center gap-1 text-ink-muted"><Scale className="h-3.5 w-3.5" />Litsenziya</dt><dd className="font-medium">{d.license}</dd></div>
              {d.row_count && <div><dt className="text-ink-muted">Qatorlar</dt><dd className="font-medium">{d.row_count}</dd></div>}
              {d.columns && <div><dt className="text-ink-muted">Ustunlar</dt><dd className="font-mono text-xs">{d.columns.join(", ")}</dd></div>}
              <div><dt className="text-ink-muted">Qo'shilgan</dt><dd className="font-medium">{formatDate(d.created_at)}</dd></div>
            </dl>
            <p className="text-xs text-ink-faint">Foydalanishda manba va litsenziyani ko'rsating.</p>
          </Card>
          <div className="flex justify-center"><ReportButton targetType="dataset" targetId={d.id} /></div>
        </aside>
      </div>
    </div>
  );
}
