import Link from "next/link";
import { Suspense } from "react";
import { LiveStrip } from "@/features/opportunities/live-strip";
import {
  ArrowRight, Bookmark, CheckCircle2, Compass, FlaskConical, Layers, Lightbulb, Map, Sparkles, Target, Trophy, Users, Circle,
} from "lucide-react";
import { Badge, Card, CardHeader, EmptyState, LinkButton, Progress, Stat } from "@/components/ui";
import { DeadlineBadge } from "@/components/ui/badges";
import { ActivityChart } from "@/components/dashboard/activity-chart";
import { OpportunityCard } from "@/features/opportunities/opportunity-card";
import { requireViewer } from "@/lib/session";
import { getDict } from "@/lib/i18n/server";
import { getOpportunitiesByIds, getUserOpportunityState, listOpportunities, scoreOpportunity } from "@/lib/data/opportunities";
import { getActiveRoadmap, listChallenges, myProjects, mySubmissions, roadmapProgress, weeklyActivity } from "@/lib/data/modules";
import { listResearch } from "@/lib/data/openlab";
import { stageLabel } from "@/lib/i18n/labels";
import { daysUntil } from "@/lib/utils";

export const metadata = { title: "Bosh sahifa" };

export default async function Dashboard() {
  const { profile: p } = await requireViewer();
  const { t } = await getDict();
  const [opps, state, roadmap, subs, challenges, projects, activity, research] = await Promise.all([
    listOpportunities({ sort: "relevant" }, p), getUserOpportunityState(p.id), getActiveRoadmap(p.id),
    mySubmissions(p.id), listChallenges(), myProjects(p.id), weeklyActivity(p.id), listResearch(),
  ]);
  const rp = roadmapProgress(roadmap);
  const scored = opps.map((o) => ({ o, ...scoreOpportunity(o, p) })).filter((x) => x.score >= 20);
  const tracked = await getOpportunitiesByIds([...state.bookmarks]);
  const upcoming = tracked.filter((o) => { const d = daysUntil(o.deadline); return d !== null && d >= 0; })
    .sort((a, b) => (a.deadline ?? "").localeCompare(b.deadline ?? "")).slice(0, 4);
  const evaluated = subs.filter((s) => s.status === "evaluated");
  const myResearch = research.filter((r) => r.members.some((m) => m.user_id === p.id));

  const checks = [
    { ok: !!p.avatar_url, label: "Profil rasmi" }, { ok: !!p.headline, label: "Qisqa sarlavha" },
    { ok: !!p.bio, label: "O'zingiz haqingizda" }, { ok: p.skills.length >= 3, label: "Kamida 3 ko'nikma" },
    { ok: p.goals.length > 0, label: "Maqsad" }, { ok: p.languages.length > 0, label: "Tillar" }, { ok: !!p.city, label: "Shahar" },
  ];
  const completion = Math.round((checks.filter((c) => c.ok).length / checks.length) * 100);
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Asia/Tashkent" }).format(new Date()));
  const greet = hour < 12 ? t.dashboard.morning : hour < 18 ? t.dashboard.afternoon : t.dashboard.evening;
  const first = p.full_name.split(" ")[0] || "do'stim";

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <section className="grid gap-4 lg:grid-cols-[1fr_380px]">
        <div className="relative overflow-hidden rounded-3xl border border-brand-200/60 bg-gradient-to-br from-brand-50 via-white to-white p-6 sm:p-8">
          <div className="absolute -right-10 -top-16 h-56 w-56 rounded-full bg-brand-200/40 blur-3xl" />
          <p className="relative text-sm font-medium text-brand-700">{new Intl.DateTimeFormat("uz-UZ", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Tashkent" }).format(new Date())}</p>
          <h1 className="relative mt-2 text-[28px] font-semibold tracking-tight sm:text-[34px]">{greet}, {first}</h1>
          <p className="relative mt-1 text-ink-muted">{t.dashboard.subtitle}</p>
          <div className="relative mt-6 flex flex-wrap gap-2">
            <LinkButton href="/opportunities"><Compass className="h-4 w-4" />Imkoniyatlarni ko'rish</LinkButton>
            <LinkButton href="/futuremap" variant="secondary"><Map className="h-4 w-4" />Yo'l xaritam</LinkButton>
          </div>
        </div>
        <Card className="p-6">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold">{t.dashboard.profileCompletion}</p>
            <span className="text-2xl font-semibold text-brand-700">{completion}%</span>
          </div>
          <Progress value={completion} className="mt-3" />
          {completion < 100 ? (
            <>
              <p className="mt-4 text-sm text-ink-muted">{t.dashboard.improve}</p>
              <ul className="mt-2 space-y-1.5">
                {checks.filter((c) => !c.ok).slice(0, 3).map((c) => (
                  <li key={c.label} className="flex items-center gap-2 text-sm"><Circle className="h-3.5 w-3.5 text-ink-faint" />{c.label}</li>
                ))}
              </ul>
              <Link href="/settings" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline">Profilni to'ldirish<ArrowRight className="h-3.5 w-3.5" /></Link>
            </>
          ) : <p className="mt-4 flex items-center gap-2 text-sm text-brand-700"><CheckCircle2 className="h-4 w-4" />Profilingiz to'liq.</p>}
        </Card>
      </section>

      {/* Stats */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        <Stat label="Sizga mos imkoniyatlar" value={scored.length} icon={<Sparkles className="h-4 w-4" />} />
        <Stat label={t.dashboard.statSaved} value={state.bookmarks.size} icon={<Bookmark className="h-4 w-4" />} />
        <Stat label={t.dashboard.statSkills} value={p.skills.length} icon={<Layers className="h-4 w-4" />} />
        <Stat label="Baholangan ishlar" value={evaluated.length} icon={<Trophy className="h-4 w-4" />} />
        <div className="col-span-2 lg:col-span-1"><Stat label={t.dashboard.statRoadmap} value={`${rp.pct}%`} icon={<Target className="h-4 w-4" />} hint={`${rp.done}/${rp.total} vazifa`} /></div>
      </section>

      {/* Live opportunities for the user's field */}
      <Suspense fallback={<div className="h-40 animate-pulse rounded-2xl bg-white ring-1 ring-line" />}>
        <LiveStrip profile={p} limit={3} />
      </Suspense>

      {/* Recommended */}
      <section>
        <div className="mb-3 flex items-end justify-between">
          <div><h2 className="text-lg font-semibold">{t.dashboard.recommended}</h2>
            <p className="text-sm text-ink-muted">Ko'nikma, ta'lim darajasi, joylashuv va maqsadingiz asosida.</p></div>
          <Link href="/opportunities" className="text-sm font-semibold text-brand-700 hover:underline">{t.common.viewAll}</Link>
        </div>
        {scored.length ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {scored.slice(0, 3).map(({ o, reasons }) => <OpportunityCard key={o.id} o={o} saved={state.bookmarks.has(o.id)} reasons={reasons} />)}
          </div>
        ) : <EmptyState icon={<Sparkles />} title="Hali mos imkoniyat yo'q" body="Profilingizga ko'nikma va maqsad qo'shing — tavsiyalar aniqroq bo'ladi." action={<LinkButton href="/settings" size="sm">Profilni yangilash</LinkButton>} />}
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        {/* Roadmap */}
        <Card className="lg:col-span-2">
          <CardHeader icon={<Map className="h-[18px] w-[18px]" />} title={t.dashboard.continueRoadmap} subtitle={roadmap?.title}
            action={<LinkButton href="/futuremap" size="sm" variant="secondary">Davom etish</LinkButton>} />
          {roadmap ? (
            <div className="p-5 sm:p-6">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {roadmap.stages.map((s, i) => {
                  const done = s.tasks.every((x) => x.completed_at); const cur = rp.currentStage?.id === s.id;
                  return (
                    <div key={s.id} className="flex min-w-[120px] flex-1 items-center gap-1.5">
                      <div className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-semibold ${done ? "bg-brand-600 text-white" : cur ? "bg-brand-100 text-brand-800 ring-2 ring-brand-600" : "bg-slate-100 text-ink-faint"}`}>
                        {done ? <CheckCircle2 className="h-4 w-4" /> : i + 1}</div>
                      <span className={`truncate text-xs font-medium ${cur ? "text-ink" : "text-ink-muted"}`}>{s.title}</span>
                      {i < roadmap.stages.length - 1 && <span className={`h-px min-w-4 flex-1 ${done ? "bg-brand-600" : "bg-line"}`} />}
                    </div>
                  );
                })}
              </div>
              {rp.currentStage && (
                <div className="mt-5 rounded-2xl bg-canvas p-4">
                  <p className="eyebrow">Joriy bosqich</p>
                  <p className="mt-1 font-semibold">{rp.currentStage.title}</p>
                  <ul className="mt-3 space-y-2">
                    {rp.currentStage.tasks.slice(0, 3).map((x) => (
                      <li key={x.id} className="flex items-center gap-2.5 text-sm">
                        {x.completed_at ? <CheckCircle2 className="h-4 w-4 text-brand-600" /> : <Circle className="h-4 w-4 text-ink-faint" />}
                        <span className={x.completed_at ? "text-ink-faint line-through" : ""}>{x.title}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="mt-4 flex items-center gap-3"><Progress value={rp.pct} /><span className="text-sm font-semibold">{rp.pct}%</span></div>
            </div>
          ) : <div className="p-6"><EmptyState title="Yo'l xaritasi yo'q" action={<LinkButton href="/futuremap" size="sm">Yaratish</LinkButton>} /></div>}
        </Card>

        {/* Deadlines */}
        <Card>
          <CardHeader title={t.dashboard.deadlines} action={<Link href="/saved" className="text-sm font-semibold text-brand-700">{t.common.viewAll}</Link>} />
          <div className="p-3 sm:p-4">
            {upcoming.length ? upcoming.map((o) => (
              <Link key={o.id} href={`/opportunities/${o.slug}`} className="flex items-center gap-3 rounded-xl p-2.5 hover:bg-canvas">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-canvas text-center leading-none ring-1 ring-line">
                  <span className="text-[15px] font-semibold">{new Date(o.deadline!).getDate()}</span>
                </div>
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{o.title}</p><p className="truncate text-xs text-ink-muted">{o.organization_name}</p></div>
                <DeadlineBadge date={o.deadline} />
              </Link>
            )) : <p className="p-4 text-sm text-ink-muted">Saqlangan imkoniyatlarda yaqin muddat yo'q.</p>}
          </div>
        </Card>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        {/* PROOFIT */}
        <Card>
          <CardHeader icon={<Trophy className="h-[18px] w-[18px]" />} title={t.dashboard.proofitActivity} action={<Link href="/proofit" className="text-sm font-semibold text-brand-700">Ochish</Link>} />
          <div className="space-y-2 p-4 sm:p-5">
            {subs.slice(0, 3).map((s) => {
              const c = challenges.find((x) => x.id === s.challenge_id);
              return (
                <div key={s.id} className="flex items-center justify-between gap-3 rounded-xl border border-line p-3">
                  <div className="min-w-0"><p className="truncate text-sm font-medium">{c?.title ?? "Topshiriq"}</p>
                    <p className="text-xs text-ink-muted">{s.status === "evaluated" ? `Mentor bahosi · ${s.total_score}/100` : "Ko'rib chiqilmoqda"}</p></div>
                  <Badge tone={s.status === "evaluated" ? "brand" : "sky"}>{s.status === "evaluated" ? "Baholandi" : "Kutilmoqda"}</Badge>
                </div>
              );
            })}
            {!subs.length && <p className="text-sm text-ink-muted">Birinchi topshiriqni bajaring va portfolio'ngizni boshlang.</p>}
            <LinkButton href="/proofit" variant="ghost" size="sm" className="w-full">Yangi topshiriq tanlash<ArrowRight className="h-4 w-4" /></LinkButton>
          </div>
        </Card>

        {/* IDEA FACTORY */}
        <Card>
          <CardHeader icon={<Lightbulb className="h-[18px] w-[18px]" />} title={t.dashboard.ideaActivity} action={<Link href="/ideas" className="text-sm font-semibold text-brand-700">Ochish</Link>} />
          <div className="space-y-2 p-4 sm:p-5">
            {projects.map((pr) => (
              <Link key={pr.id} href={`/ideas/${pr.idea_id}`} className="block rounded-xl border border-line p-3 hover:border-line-strong">
                <div className="flex items-center justify-between"><p className="text-sm font-medium">{pr.name}</p><Badge>{stageLabel(pr.stage)}</Badge></div>
                <div className="mt-2.5 flex items-center gap-2"><Progress value={pr.progress} className="h-1.5" /><span className="text-xs text-ink-muted">{pr.progress}%</span></div>
                <p className="mt-2 flex items-center gap-1 text-xs text-ink-muted"><Users className="h-3.5 w-3.5" />{pr.members.length} a'zo · {pr.tasks.filter((x) => x.status !== "done").length} ochiq vazifa</p>
              </Link>
            ))}
            {!projects.length && <p className="text-sm text-ink-muted">Hali loyihada emassiz. Jamoa izlayotgan g'oyalarni ko'ring.</p>}
          </div>
        </Card>

        {/* Weekly */}
        <Card>
          <CardHeader title={t.dashboard.weekly} subtitle={`${activity.reduce((n, a) => n + a.value, 0)} ta amal shu hafta`} />
          <div className="px-3 pb-4 pt-2"><ActivityChart data={activity} /></div>
        </Card>
      </section>

      {/* OPENLAB */}
      <Card>
        <CardHeader icon={<FlaskConical className="h-[18px] w-[18px]" />} title={t.dashboard.openlab} subtitle="Siz qatnashayotgan ochiq tadqiqotlar"
          action={<LinkButton href="/openlab" size="sm" variant="secondary">OPENLAB</LinkButton>} />
        <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-3">
          {(myResearch.length ? myResearch : research.slice(0, 3)).slice(0, 3).map((r) => (
            <Link key={r.id} href={`/openlab/projects/${r.slug}`} className="rounded-xl border border-line p-4 hover:border-line-strong">
              <p className="line-clamp-2 text-sm font-medium">{r.title}</p>
              <div className="mt-3 flex items-center gap-2"><Progress value={r.progress} className="h-1.5" /><span className="text-xs text-ink-muted">{r.progress}%</span></div>
            </Link>
          ))}
        </div>
      </Card>
    </div>
  );
}
