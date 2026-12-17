import { Suspense } from "react";
import Link from "next/link";
import { Database, ExternalLink, FileSpreadsheet, FileJson, FileText, Upload } from "lucide-react";
import { Badge, EmptyState, LinkButton } from "@/components/ui";
import { DemoBadge } from "@/components/ui/badges";
import { FilterBar } from "@/components/shared/filter-bar";
import { listDatasets } from "@/lib/data/openlab";
import { RESEARCH_CATEGORIES, researchCategoryLabel } from "@/lib/i18n/labels";

export const metadata = { title: "Open Data" };
const ICON = { csv: FileSpreadsheet, xlsx: FileSpreadsheet, json: FileJson, pdf: FileText };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const items = await listDatasets({ q: sp.q, category: sp.category, format: sp.format });
  return (
    <>
      <div className="mb-5 flex items-end justify-between gap-4">
        <div><h1 className="text-2xl font-semibold tracking-tight">Open Data markazi</h1><p className="mt-1 text-sm text-ink-muted">Har bir dataset manbasi va litsenziyasi bilan. Rasmiy maqom faqat moderator tekshiruvidan keyin beriladi.</p></div>
        <LinkButton href="/openlab/data/new"><Upload className="h-4 w-4" /><span className="hidden sm:inline">Dataset yuklash</span></LinkButton>
      </div>
      <Suspense><FilterBar placeholder="Dataset, manba yoki mavzu"
        chips={{ name: "category", label: "Soha", options: RESEARCH_CATEGORIES.map((c) => ({ value: c.key, label: c.label })) }}
        filters={[{ name: "format", label: "Format", options: ["csv", "xlsx", "json", "pdf"].map((f) => ({ value: f, label: f.toUpperCase() })) }]} /></Suspense>
      {items.length ? (
        <div className="card divide-y divide-line">
          {items.map((d) => {
            const I = ICON[d.format];
            return (
              <Link key={d.id} href={`/openlab/data/${d.slug}`} className="flex flex-col gap-3 p-5 hover:bg-canvas/60 sm:flex-row sm:items-center">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-canvas ring-1 ring-line"><I className="h-5 w-5 text-brand-700" /></span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5"><p className="font-medium">{d.title}</p>{d.is_official && <Badge tone="brand">Rasmiy manba</Badge>}{d.is_demo && <DemoBadge />}{d.external_url && <Badge><ExternalLink className="h-3 w-3" />Tashqi</Badge>}</div>
                  <p className="mt-1 line-clamp-1 text-sm text-ink-muted">{d.description}</p>
                  <p className="mt-1.5 text-xs text-ink-faint">Manba: {d.source_name} · Litsenziya: {d.license}</p>
                </div>
                <div className="flex shrink-0 gap-1.5"><Badge>{d.format.toUpperCase()}</Badge><Badge>{researchCategoryLabel(d.category)}</Badge></div>
              </Link>
            );
          })}
        </div>
      ) : <EmptyState icon={<Database />} title="Dataset topilmadi" />}
    </>
  );
}
