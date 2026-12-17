import Link from "next/link";
import { Bookmark } from "lucide-react";
import { Card, EmptyState, LinkButton, PageHeader } from "@/components/ui";
import { DeadlineBadge, VerificationBadge } from "@/components/ui/badges";
import { StatusSelect } from "@/features/opportunities/tracker";
import { requireViewer } from "@/lib/session";
import { getOpportunitiesByIds, getUserOpportunityState } from "@/lib/data/opportunities";
import { APP_STATUSES, oppTypeLabel } from "@/lib/i18n/labels";

export const metadata = { title: "Saqlanganlar" };

export default async function Page() {
  const { profile } = await requireViewer();
  const state = await getUserOpportunityState(profile.id);
  const ids = [...new Set([...state.bookmarks, ...state.tracked.map((t) => t.opportunity_id)])];
  const opps = await getOpportunitiesByIds(ids);
  const statusOf = (id: string) => state.tracked.find((t) => t.opportunity_id === id)?.status ?? "saved";
  const counts = Object.fromEntries(APP_STATUSES.map((s) => [s.value, opps.filter((o) => statusOf(o.id) === s.value).length]));

  return (
    <>
      <PageHeader title="Saqlanganlar va arizalar" subtitle="Saqlangan imkoniyatlar va har birining shaxsiy kuzatuv holati." />
      {opps.length === 0 ? (
        <EmptyState icon={<Bookmark />} title="Hali hech narsa saqlanmagan" body="Imkoniyat kartasidagi belgini bosib saqlang — muddatlarni shu yerda kuzatasiz." action={<LinkButton href="/opportunities" size="sm">Imkoniyatlarni ko'rish</LinkButton>} />
      ) : (
        <>
          <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
            {APP_STATUSES.map((s) => <div key={s.value} className={`shrink-0 rounded-xl px-3 py-2 text-sm ${s.tone}`}><b>{counts[s.value]}</b> · {s.label}</div>)}
          </div>
          <Card className="divide-y divide-line">
            {opps.sort((a, b) => (a.deadline ?? "9").localeCompare(b.deadline ?? "9")).map((o) => (
              <div key={o.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:p-5">
                <span className="hidden h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 font-bold text-brand-700 sm:grid">{o.organization_name.charAt(0)}</span>
                <div className="min-w-0 flex-1">
                  <Link href={`/opportunities/${o.slug}`} className="font-medium hover:text-brand-700">{o.title}</Link>
                  <p className="text-sm text-ink-muted">{o.organization_name} · {oppTypeLabel(o.type)}</p>
                  <div className="mt-2 flex gap-1.5"><DeadlineBadge date={o.deadline} /><VerificationBadge v={o.verification} /></div>
                </div>
                <div className="sm:w-64"><StatusSelect id={o.id} initial={statusOf(o.id)} compact /></div>
              </div>
            ))}
          </Card>
          <p className="mt-3 text-xs text-ink-faint">Holat — shaxsiy rejangiz. Ariza tashkilotning rasmiy saytida topshiriladi.</p>
        </>
      )}
    </>
  );
}
