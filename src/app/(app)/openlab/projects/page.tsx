import { Suspense } from "react";
import { FlaskConical, Plus } from "lucide-react";
import { EmptyState, LinkButton } from "@/components/ui";
import { FilterBar } from "@/components/shared/filter-bar";
import { ResearchCard } from "@/features/openlab/research-card";
import { listResearch } from "@/lib/data/openlab";
import { REGIONS, RESEARCH_CATEGORIES, RESEARCH_STATUS } from "@/lib/i18n/labels";

export const metadata = { title: "Tadqiqot loyihalari" };
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const items = await listResearch({ q: sp.q, category: sp.category, status: sp.status, region: sp.region });
  return (
    <>
      <div className="mb-5 flex items-end justify-between gap-4">
        <div><h1 className="text-2xl font-semibold tracking-tight">Tadqiqot loyihalari</h1><p className="mt-1 text-sm text-ink-muted">Jamoaga qo'shiling yoki o'z tadqiqotingizni boshlang.</p></div>
        <LinkButton href="/openlab/projects/new"><Plus className="h-4 w-4" /><span className="hidden sm:inline">Yangi loyiha</span></LinkButton>
      </div>
      <Suspense><FilterBar placeholder="Mavzu, savol yoki ko'nikma bo'yicha qidiring"
        chips={{ name: "category", label: "Soha", options: RESEARCH_CATEGORIES.map((c) => ({ value: c.key, label: c.label })) }}
        filters={[{ name: "status", label: "Holat", options: RESEARCH_STATUS.map((s) => ({ value: s.value, label: s.label })) },
          { name: "region", label: "Hudud", options: REGIONS.map((r) => ({ value: r.code, label: r.name })) }]} /></Suspense>
      {items.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{items.map((r) => <ResearchCard key={r.id} r={r} />)}</div>
        : <EmptyState icon={<FlaskConical />} title="Loyiha topilmadi" action={<LinkButton href="/openlab/projects/new" size="sm">Loyiha boshlash</LinkButton>} />}
    </>
  );
}
