import { Suspense } from "react";
import { Compass, Plus } from "lucide-react";
import { EmptyState, LinkButton, PageHeader } from "@/components/ui";
import { FilterBar } from "@/components/shared/filter-bar";
import { OpportunityCard } from "@/features/opportunities/opportunity-card";
import { LiveStrip } from "@/features/opportunities/live-strip";
import { requireViewer } from "@/lib/session";
import { getUserOpportunityState, listOpportunities, scoreOpportunity, type OppFilters } from "@/lib/data/opportunities";
import { OPP_TYPES } from "@/lib/i18n/labels";

export const metadata = { title: "Imkoniyatlar" };

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const { profile } = await requireViewer();
  const f: OppFilters = { q: sp.q, type: (sp.type as OppFilters["type"]) ?? "", city: sp.city, online: sp.online === "1" ? "1" : "",
    level: sp.level, sort: (sp.sort as OppFilters["sort"]) || "relevant", includeExpired: sp.expired === "1" };
  const [items, state] = await Promise.all([listOpportunities(f, profile), getUserOpportunityState(profile.id)]);
  return (
    <>
      <PageHeader title="Imkoniyatlar" subtitle="Stipendiyalar, grantlar, amaliyotlar, tanlovlar va boshqalar — sizga moslari birinchi."
        actions={<LinkButton href="/opportunities/submit" variant="secondary"><Plus className="h-4 w-4" />Imkoniyat yuborish</LinkButton>} />
      <Suspense fallback={<div className="mb-8 h-40 animate-pulse rounded-2xl bg-white ring-1 ring-line" />}>
        <LiveStrip profile={profile} />
      </Suspense>
      <h2 className="mb-3 text-lg font-semibold">NEXTGEN katalogi</h2>
      <Suspense>
        <FilterBar placeholder="Nom, tashkilot yoki teg bo'yicha qidiring"
          chips={{ name: "type", label: "Turi", options: OPP_TYPES.map((t) => ({ value: t.type, label: t.label })) }}
          sort={{ name: "sort", label: "Saralash", options: [{ value: "relevant", label: "Eng mos" }, { value: "newest", label: "Eng yangi" }, { value: "deadline", label: "Muddati yaqin" }, { value: "popular", label: "Ommabop" }] }}
          filters={[
            { name: "online", label: "Format", options: [{ value: "1", label: "Faqat onlayn" }] },
            { name: "city", label: "Shahar", options: ["Toshkent", "Samarqand", "Buxoro", "Namangan", "Andijon", "Farg'ona", "Nukus"].map((c) => ({ value: c, label: c })) },
            { name: "level", label: "Ta'lim darajasi", options: [{ value: "school", label: "Maktab" }, { value: "bachelor", label: "Bakalavr" }, { value: "master", label: "Magistr" }, { value: "graduate", label: "Bitiruvchi" }] },
            { name: "expired", label: "Muddati o'tganlar", options: [{ value: "1", label: "Ko'rsatish" }] },
          ]} />
      </Suspense>
      <p className="mb-4 text-sm text-ink-muted">{items.length} ta natija</p>
      {items.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((o) => <OpportunityCard key={o.id} o={o} saved={state.bookmarks.has(o.id)} reasons={f.sort === "relevant" ? scoreOpportunity(o, profile).reasons : undefined} />)}
        </div>
      ) : <EmptyState icon={<Compass />} title="Hech narsa topilmadi" body="Boshqa so'z yoki filtrlarni sinab ko'ring." />}
    </>
  );
}
