import { Suspense } from "react";
import Link from "next/link";
import { Clock, Megaphone, Trophy, CheckCircle2, Hourglass } from "lucide-react";
import { Badge, Card, EmptyState, PageHeader } from "@/components/ui";
import { DemoBadge } from "@/components/ui/badges";
import { FilterBar } from "@/components/shared/filter-bar";
import { requireViewer } from "@/lib/session";
import { listChallenges, mySubmissions } from "@/lib/data/modules";
import { LEVEL_LABEL, SKILL_CATEGORIES } from "@/lib/i18n/labels";
import { cn, formatDate } from "@/lib/utils";

export const metadata = { title: "PROOFIT" };
const DIFF_TONE = { beginner: "brand", intermediate: "amber", advanced: "rose" } as const;

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const { profile } = await requireViewer();
  const [items, subs] = await Promise.all([listChallenges({ category: sp.category, difficulty: sp.difficulty, q: sp.q }), mySubmissions(profile.id)]);
  const all = await listChallenges();
  const tab = sp.tab === "mine" ? "mine" : "all";
  const done = subs.filter((s) => s.status === "evaluated");
  const avg = done.length ? Math.round(done.reduce((n, s) => n + (s.total_score ?? 0), 0) / done.length) : null;

  return (
    <>
      <PageHeader eyebrow={<Badge tone="brand"><Trophy className="h-3.5 w-3.5" />PROOFIT</Badge>} title="Ko'nikmangizni amalda isbotlang"
        subtitle="Amaliy topshiriqlarni bajaring. Ochiq mezonlar bo'yicha mentor baholaydi va natija portfolioga tushadi." />
      <div className="mb-6 grid grid-cols-3 gap-3">
        <div className="card p-4"><p className="text-xs text-ink-muted">Yuborilgan</p><p className="mt-1 text-2xl font-semibold">{subs.length}</p></div>
        <div className="card p-4"><p className="text-xs text-ink-muted">Baholangan</p><p className="mt-1 text-2xl font-semibold">{done.length}</p></div>
        <div className="card p-4"><p className="text-xs text-ink-muted">O'rtacha baho</p><p className="mt-1 text-2xl font-semibold">{avg ?? "—"}</p></div>
      </div>
      <div className="mb-5 inline-flex rounded-xl bg-white p-1 ring-1 ring-line">
        {[["all", "Topshiriqlar"], ["mine", "Mening ishlarim"]].map(([k, l]) => (
          <Link key={k} href={k === "all" ? "/proofit" : "/proofit?tab=mine"} className={cn("rounded-lg px-4 py-1.5 text-sm font-medium", tab === k ? "bg-brand-600 text-white" : "text-ink-muted hover:text-ink")}>{l}</Link>
        ))}
      </div>

      {tab === "all" ? (
        <>
          <Suspense><FilterBar placeholder="Topshiriq qidiring"
            chips={{ name: "category", label: "Yo'nalish", options: SKILL_CATEGORIES.map((c) => ({ value: c, label: c })) }}
            filters={[{ name: "difficulty", label: "Daraja", options: Object.entries(LEVEL_LABEL).map(([v, l]) => ({ value: v, label: l })) }]} /></Suspense>
          {items.length ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((c) => {
                const sub = subs.find((s) => s.challenge_id === c.id);
                return (
                  <Link key={c.id} href={`/proofit/${c.slug}`} className="card card-hover flex flex-col p-5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge tone={DIFF_TONE[c.difficulty]}>{LEVEL_LABEL[c.difficulty]}</Badge><Badge>{c.skill_category}</Badge>
                      {c.is_sponsored && <Badge tone="violet"><Megaphone className="h-3 w-3" />Homiylik</Badge>}{c.is_demo && <DemoBadge />}
                    </div>
                    <h3 className="mt-4 text-[15px] font-semibold">{c.title}</h3>
                    <p className="mt-1.5 line-clamp-2 text-sm text-ink-muted">{c.summary}</p>
                    <div className="mt-auto flex items-center justify-between pt-5 text-xs text-ink-muted">
                      <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />~{c.estimated_hours} soat · {c.evaluation_criteria.length} mezon</span>
                      {sub && <span className="font-medium text-brand-700">{sub.status === "evaluated" ? `${sub.total_score}/100` : "Yuborilgan"}</span>}
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : <EmptyState icon={<Trophy />} title="Topshiriq topilmadi" />}
        </>
      ) : subs.length ? (
        <Card className="divide-y divide-line">
          {subs.map((s) => {
            const c = all.find((x) => x.id === s.challenge_id);
            return (
              <div key={s.id} className="p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div><Link href={`/proofit/${c?.slug}`} className="font-medium hover:text-brand-700">{c?.title}</Link>
                    <p className="text-sm text-ink-muted">Yuborildi: {formatDate(s.created_at)}</p></div>
                  {s.status === "evaluated" ? <div className="text-right"><p className="text-2xl font-semibold text-brand-700">{s.total_score}<span className="text-sm text-ink-faint">/100</span></p>
                    <p className="text-xs text-ink-muted">{s.evaluation_source === "mentor" ? "Mentor bahosi" : "O'z-o'zini baholash"}</p></div>
                    : <Badge tone={s.status === "needs_changes" ? "amber" : "sky"}>{s.status === "needs_changes" ? <>Tuzatish kerak</> : <><Hourglass className="h-3 w-3" />Ko'rib chiqilmoqda</>}</Badge>}
                </div>
                {s.status === "evaluated" && c && s.scores && (
                  <div className="mt-4 grid gap-3 rounded-xl bg-canvas p-4 sm:grid-cols-2">
                    {c.evaluation_criteria.map((k) => (
                      <div key={k.key}><div className="flex justify-between text-sm"><span>{k.label} <span className="text-ink-faint">· {k.weight}%</span></span><span className="font-medium">{s.scores![k.key]}/5</span></div>
                        <div className="mt-1.5 h-1.5 rounded-full bg-white"><div className="h-1.5 rounded-full bg-brand-600" style={{ width: `${(s.scores![k.key] / 5) * 100}%` }} /></div></div>
                    ))}
                    {s.feedback && <p className="text-sm text-ink-soft sm:col-span-2"><CheckCircle2 className="mr-1.5 inline h-4 w-4 text-brand-600" />{s.feedback}</p>}
                  </div>
                )}
              </div>
            );
          })}
        </Card>
      ) : <EmptyState icon={<Trophy />} title="Hali ish yubormagansiz" body="Birinchi topshiriqni tanlang — boshlang'ich darajadagilardan boshlash mumkin." />}
      <p className="mt-6 text-xs text-ink-faint">PROOFIT baholari mentorlar tomonidan ochiq mezonlar asosida beriladi va rasmiy kasbiy malaka hisoblanmaydi.</p>
    </>
  );
}
