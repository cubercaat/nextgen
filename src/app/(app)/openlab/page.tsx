import Link from "next/link";
import { ArrowRight, BookOpen, Database, FlaskConical, Map, Plus, ShieldCheck, Trophy, Users } from "lucide-react";
import { Avatar, Card, CardHeader, EmptyState, LinkButton, Stat } from "@/components/ui";
import { ReviewBadge } from "@/components/ui/badges";
import { ResearchCard } from "@/features/openlab/research-card";
import { requireViewer } from "@/lib/session";
import { listDatasets, listMentors, listPublications, listResearch, listResearchChallenges, recommendResearch } from "@/lib/data/openlab";
import { listOpportunities } from "@/lib/data/opportunities";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "OPENLAB" };
export default async function Page() {
  const { profile } = await requireViewer();
  const [research, datasets, pubs, mentors, challenges, opps] = await Promise.all([
    listResearch(), listDatasets(), listPublications(), listMentors(), listResearchChallenges(), listOpportunities({}, profile)]);
  const mine = research.filter((r) => r.members.some((m) => m.user_id === profile.id));
  const recommended = recommendResearch(research, profile.skills.map((s) => s.skill), profile.id).slice(0, 3);
  const active = research.filter((r) => ["active", "recruiting"].includes(r.status));
  const grants = opps.filter((o) => ["research", "grant_local", "grant_international", "competition"].includes(o.type)).slice(0, 3);

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-3xl bg-ink p-6 text-white sm:p-8">
        <div className="lab-grid absolute inset-0 opacity-[0.12]" />
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-brand-500/30 blur-3xl" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div><p className="text-sm text-brand-300">Science is not limited to laboratories.</p>
            <h1 className="mt-2 max-w-xl text-[28px] font-semibold leading-tight tracking-tight sm:text-[34px]">Savol bering. Ma'lumot to'plang. Birga kashf eting.</h1></div>
          <div className="flex flex-wrap gap-2">
            <LinkButton href="/openlab/projects/new" className="bg-white text-ink hover:bg-brand-50"><Plus className="h-4 w-4" />Tadqiqot boshlash</LinkButton>
            <LinkButton href="/openlab/map" variant="ghost" className="text-white hover:bg-white/10 hover:text-white"><Map className="h-4 w-4" />Xarita</LinkButton>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Faol loyihalar" value={active.length} icon={<FlaskConical className="h-4 w-4" />} />
        <Stat label="Mening loyihalarim" value={mine.length} icon={<Users className="h-4 w-4" />} />
        <Stat label="Ochiq datasetlar" value={datasets.length} icon={<Database className="h-4 w-4" />} />
        <Stat label="Nashrlar" value={pubs.length} icon={<BookOpen className="h-4 w-4" />} hint={`${pubs.filter((p) => p.review === "mentor_reviewed").length} tasi mentor ko'rigidan o'tgan`} />
      </div>

      <section>
        <div className="mb-3 flex items-end justify-between"><h2 className="text-lg font-semibold">Men qo'shilgan tadqiqotlar</h2><Link href="/openlab/projects" className="text-sm font-semibold text-brand-700">Barchasi</Link></div>
        {mine.length ? <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{mine.map((r) => <ResearchCard key={r.id} r={r} />)}</div>
          : <EmptyState icon={<FlaskConical />} title="Hali tadqiqot jamoasida emassiz" body="Quyidagi tavsiyalardan birini tanlang yoki o'z savolingiz bilan loyiha boshlang." />}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Siz uchun tavsiya etilgan tadqiqotlar</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{recommended.map((r) => <ResearchCard key={r.id} r={r} />)}</div>
      </section>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader icon={<BookOpen className="h-[18px] w-[18px]" />} title="So'nggi nashrlar" action={<Link href="/openlab/publications" className="text-sm font-semibold text-brand-700">Kutubxona</Link>} />
          <div className="divide-y divide-line">
            {pubs.slice(0, 4).map((p) => (
              <Link key={p.id} href={`/openlab/publications/${p.slug}`} className="block p-5 hover:bg-canvas/60">
                <div className="flex flex-wrap items-center gap-2"><ReviewBadge state={p.review} /><span className="text-xs text-ink-faint">{formatDate(p.published_at)}</span></div>
                <p className="mt-2 font-medium">{p.title}</p><p className="mt-1 text-sm text-ink-muted">{p.authors.join(", ")}</p>
              </Link>
            ))}
          </div>
        </Card>
        <div className="space-y-4">
          <Card>
            <CardHeader icon={<Trophy className="h-[18px] w-[18px]" />} title="Tadqiqot tanlovlari" />
            <div className="space-y-2 p-4">{challenges.map((c) => (
              <Link key={c.id} href="/openlab/challenges" className="block rounded-xl border border-line p-3 hover:border-line-strong">
                <p className="text-sm font-medium">{c.title}</p><p className="mt-1 text-xs text-ink-muted">{c.org_name ?? "Hamjamiyat"} · {formatDate(c.deadline)}</p></Link>))}</div>
          </Card>
          <Card>
            <CardHeader icon={<ShieldCheck className="h-[18px] w-[18px]" />} title="Mentorlar" action={<Link href="/openlab/mentors" className="text-sm font-semibold text-brand-700">Barchasi</Link>} />
            <div className="space-y-3 p-4">{mentors.slice(0, 3).map((m) => (
              <div key={m.user_id} className="flex items-center gap-3"><Avatar name={m.full_name} size={34} />
                <div className="min-w-0"><p className="truncate text-sm font-medium">{m.full_name}</p><p className="truncate text-xs text-ink-muted">{m.expertise.join(" · ")}</p></div></div>))}</div>
          </Card>
        </div>
      </div>

      {grants.length > 0 && (
        <Card>
          <CardHeader title="Tadqiqotga mos imkoniyatlar" subtitle="Opportunities modulidan: grantlar, tanlovlar, ilmiy dasturlar" />
          <div className="grid gap-2 p-4 sm:grid-cols-3">{grants.map((o) => (
            <Link key={o.id} href={`/opportunities/${o.slug}`} className="flex items-center justify-between gap-3 rounded-xl border border-line p-3 text-sm hover:border-line-strong">
              <span className="truncate font-medium">{o.title}</span><ArrowRight className="h-4 w-4 shrink-0 text-ink-faint" /></Link>))}</div>
        </Card>
      )}
    </div>
  );
}
