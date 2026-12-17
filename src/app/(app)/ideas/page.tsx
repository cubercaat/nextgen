import { Suspense } from "react";
import Link from "next/link";
import { Lightbulb, MessageSquare, Plus, Users } from "lucide-react";
import { Avatar, Badge, EmptyState, LinkButton, PageHeader } from "@/components/ui";
import { DemoBadge } from "@/components/ui/badges";
import { FilterBar } from "@/components/shared/filter-bar";
import { VoteButton } from "@/features/ideas/client";
import { requireViewer } from "@/lib/session";
import { listIdeas } from "@/lib/data/modules";
import { IDEA_CATEGORIES, IDEA_CATEGORY_UZ, STAGES, stageLabel } from "@/lib/i18n/labels";

export const metadata = { title: "IDEA FACTORY" };
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const { profile } = await requireViewer();
  const ideas = await listIdeas({ category: sp.category, stage: sp.stage, q: sp.q, sort: sp.sort }, profile.id);
  return (
    <>
      <PageHeader eyebrow={<Badge tone="brand"><Lightbulb className="h-3.5 w-3.5" />IDEA FACTORY</Badge>} title="G'oyalarni haqiqiy loyihaga aylantiring"
        subtitle="G'oyangizni e'lon qiling, fikr oling, jamoa yig'ing va loyiha maydonida birga ishlang."
        actions={<LinkButton href="/ideas/new"><Plus className="h-4 w-4" />G'oya e'lon qilish</LinkButton>} />
      <Suspense><FilterBar placeholder="G'oyalarni qidiring"
        chips={{ name: "category", label: "Kategoriya", options: IDEA_CATEGORIES.map((c) => ({ value: c, label: IDEA_CATEGORY_UZ[c] })) }}
        sort={{ name: "sort", label: "Saralash", options: [{ value: "", label: "Eng yangi" }, { value: "top", label: "Eng ko'p ovoz" }] }}
        filters={[{ name: "stage", label: "Bosqich", options: STAGES.map((s) => ({ value: s.value, label: s.label })) }]} /></Suspense>
      {ideas.length ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {ideas.map((i) => (
            <Link key={i.id} href={`/ideas/${i.id}`} className="card card-hover flex gap-4 p-5">
              <VoteButton id={i.id} count={i.vote_count} voted={!!i.has_voted} disabled={i.author.id === profile.id} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5"><Badge tone="brand">{stageLabel(i.stage)}</Badge><Badge>{IDEA_CATEGORY_UZ[i.category] ?? i.category}</Badge>{i.is_demo && <DemoBadge />}</div>
                <h3 className="mt-2.5 text-[17px] font-semibold">{i.title}</h3>
                <p className="mt-1 line-clamp-2 text-sm text-ink-muted"><b className="font-medium text-ink-soft">Muammo:</b> {i.problem}</p>
                {i.team_roles.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{i.team_roles.map((r) => <span key={r} className="rounded-md border border-dashed border-brand-300 px-2 py-0.5 text-xs text-brand-700">+ {r}</span>)}</div>}
                <div className="mt-4 flex items-center gap-4 text-xs text-ink-muted">
                  <span className="flex items-center gap-1.5"><Avatar name={i.author.full_name} size={20} />{i.author.full_name}</span>
                  <span className="flex items-center gap-1"><MessageSquare className="h-3.5 w-3.5" />{i.comment_count}</span>
                  {i.project_id && <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" />Jamoa bor</span>}
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : <EmptyState icon={<Lightbulb />} title="G'oya topilmadi" action={<LinkButton href="/ideas/new" size="sm">Birinchi bo'ling</LinkButton>} />}
    </>
  );
}
