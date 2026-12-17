import Link from "next/link";
import { AlertTriangle, ArrowUpRight, ClipboardCheck, Compass, Flag, FlaskConical, Lightbulb, ShieldCheck, Users } from "lucide-react";
import { Avatar, Badge, Card, CardHeader, EmptyState, PageHeader, Stat } from "@/components/ui";
import { EvaluateForm, GrowthChart, ModulesChart, OpenLabActions, OppActions, ReportActions, UserActions } from "@/features/admin/client";
import { adminOverview, adminQueues } from "@/lib/data/admin";
import { isDemoMode } from "@/lib/env";
import { cn, safeUrl, timeAgo } from "@/lib/utils";

export const metadata = { title: "Admin panel" };
const TABS = [["overview", "Umumiy"], ["opportunities", "Imkoniyatlar"], ["reviews", "PROOFIT ko'rik"], ["reports", "Shikoyatlar"], ["openlab", "OPENLAB"], ["partners", "Hamkorlar"], ["users", "Foydalanuvchilar"]];
const REASON: Record<string, string> = { spam: "Spam", harassment: "Haqorat", fraud: "Firibgarlik", inappropriate: "Nomaqbul", misinformation: "Noto'g'ri ma'lumot", security_disclosure: "Zaiflik oshkor qilingan", other: "Boshqa" };

export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const tab = (await searchParams).tab ?? "overview";
  const [o, q] = await Promise.all([adminOverview(), adminQueues()]);
  return (
    <>
      <PageHeader eyebrow={<Badge tone="dark"><ShieldCheck className="h-3.5 w-3.5" />Admin</Badge>} title="Boshqaruv paneli" subtitle="Barcha amallar serverda rol tekshiruvi bilan bajariladi va audit jurnaliga yoziladi." />
      <div className="-mx-4 mb-6 overflow-x-auto px-4 sm:mx-0 sm:px-0"><div className="inline-flex min-w-max gap-1 rounded-2xl border border-line bg-white p-1">
        {TABS.map(([k, l]) => <Link key={k} href={`/admin?tab=${k}`} className={cn("rounded-xl px-3.5 py-2 text-sm font-medium", tab === k ? "bg-ink text-white" : "text-ink-muted hover:bg-canvas")}>{l}</Link>)}</div></div>

      {tab === "overview" && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label="Foydalanuvchilar" value={o.users} icon={<Users className="h-4 w-4" />} hint={`7 kunda faol: ${o.active7d}`} />
            <Stat label="Imkoniyatlar" value={o.opportunities} icon={<Compass className="h-4 w-4" />} hint={`${o.pendingOpps} tasi tekshiruvda`} />
            <Stat label="Loyihalar / tadqiqotlar" value={`${o.projects} / ${o.research}`} icon={<Lightbulb className="h-4 w-4" />} />
            <Stat label="Navbatlar" value={o.pendingReviews + o.openReports} icon={<AlertTriangle className="h-4 w-4" />} hint={`${o.pendingReviews} ko'rik · ${o.openReports} shikoyat`} />
          </div>
          {isDemoMode() && <p className="text-xs text-amber-700">Demo rejim: analitika raqamlari namunaviy.</p>}
          <div className="grid gap-4 lg:grid-cols-2">
            <Card><CardHeader title="Foydalanuvchilar o'sishi" subtitle="Oxirgi 8 hafta" /><div className="p-4"><GrowthChart data={o.growth} /></div></Card>
            <Card><CardHeader title="Modullar faolligi" subtitle="Jami amallar" /><div className="p-4"><ModulesChart data={o.modules} /></div></Card>
          </div>
        </div>
      )}

      {tab === "opportunities" && (q.opps.length ? <Card className="divide-y divide-line">{q.opps.map((x) => (
        <div key={x.id} className="space-y-3 p-5"><div className="flex flex-wrap items-start justify-between gap-2"><div><p className="font-medium">{x.title}</p><p className="text-sm text-ink-muted">{x.organization_name} · {timeAgo(x.created_at)}</p></div>
          {safeUrl(x.official_url) ? <a href={safeUrl(x.official_url)!} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1 text-sm font-medium text-brand-700">Rasmiy manbani ochish<ArrowUpRight className="h-3.5 w-3.5" /></a> : <Badge tone="rose">Rasmiy havola yo'q</Badge>}</div>
          <OppActions id={x.id} /></div>))}</Card> : <EmptyState icon={<Compass />} title="Tekshiruvda e'lon yo'q" />)}

      {tab === "reviews" && (q.submissions.length ? <div className="space-y-4">{q.submissions.map((s) => (
        <Card key={s.id} className="grid gap-6 p-5 lg:grid-cols-2">
          <div><Badge>{s.challenge.skill_category}</Badge><p className="mt-2 font-semibold">{s.challenge.title}</p><p className="text-sm text-ink-muted">{s.user_name} · {timeAgo(s.created_at)}</p>
            <p className="mt-3 text-sm text-ink-soft">{s.explanation}</p>
            <div className="mt-2 flex flex-wrap gap-2">{s.links.map((l) => safeUrl(l.url) && <a key={l.url} href={safeUrl(l.url)!} target="_blank" rel="noopener noreferrer nofollow" className="chip h-8 text-xs">{l.kind}<ArrowUpRight className="h-3 w-3" /></a>)}</div></div>
          <EvaluateForm submissionId={s.id} challenge={s.challenge} /></Card>))}</div>
        : <EmptyState icon={<ClipboardCheck />} title="Ko'rik navbati bo'sh" />)}

      {tab === "reports" && (q.reports.length ? <Card className="divide-y divide-line">{q.reports.map((r) => (
        <div key={r.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center"><Flag className="h-5 w-5 shrink-0 text-rose-600" />
          <div className="flex-1"><p className="text-sm font-medium">{REASON[r.reason]} · <span className="text-ink-muted">{r.target_type} / {r.target_id.slice(0, 8)}</span></p>{r.details && <p className="text-sm text-ink-muted">{r.details}</p>}<p className="text-xs text-ink-faint">{timeAgo(r.created_at)}</p></div>
          <ReportActions id={r.id} /></div>))}</Card> : <EmptyState icon={<Flag />} title="Ochiq shikoyat yo'q" />)}

      {tab === "openlab" && (
        <div className="space-y-5">
          <Card><CardHeader icon={<FlaskConical className="h-[18px] w-[18px]" />} title="Datasetlar tekshiruvi" subtitle="Manba, litsenziya va shaxsiy ma'lumot ruxsatini tekshiring" />
            <div className="divide-y divide-line">{q.datasets.length ? q.datasets.map((d) => (
              <div key={d.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center"><div className="flex-1"><p className="font-medium">{d.title}</p><p className="text-sm text-ink-muted">Manba: {d.source_name} · {d.license}</p>
                {d.contains_personal_data && <Badge tone="rose" className="mt-1">Shaxsiy ma'lumot bor — ruxsat asosini tekshiring</Badge>}</div><OpenLabActions kind="dataset" id={d.id} /></div>))
              : <p className="p-5 text-sm text-ink-muted">Navbat bo'sh.</p>}</div></Card>
          <Card><CardHeader title="Mentorlarni tasdiqlash" />
            <div className="divide-y divide-line">{q.mentors.length ? q.mentors.map((m) => (
              <div key={m.user_id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center"><Avatar name={m.full_name} size={36} /><div className="flex-1"><p className="font-medium">{m.full_name}</p><p className="text-sm text-ink-muted">{m.title}</p>
                {safeUrl(m.credentials_url) && <a href={safeUrl(m.credentials_url)!} target="_blank" rel="noopener noreferrer nofollow" className="text-sm text-brand-700">Hujjatlar</a>}</div><OpenLabActions kind="mentor" id={m.user_id} /></div>))
              : <p className="p-5 text-sm text-ink-muted">Navbat bo'sh.</p>}</div></Card>
        </div>
      )}

      {tab === "partners" && <Card><CardHeader title="Tashkilotlarni tasdiqlash" subtitle="“Tasdiqlangan” maqom faqat shu yerda beriladi" />
        <div className="divide-y divide-line">{q.orgs.length ? q.orgs.map((g) => (
          <div key={g.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center"><div className="flex-1"><p className="font-medium">{g.name}</p><p className="text-sm text-ink-muted">{g.type}{g.website && ` · ${g.website}`}</p></div><OpenLabActions kind="organization" id={g.id} /></div>))
          : <p className="p-5 text-sm text-ink-muted">Navbat bo'sh.</p>}</div></Card>}

      {tab === "users" && <Card className="divide-y divide-line">{q.users.map((u) => (
        <div key={u.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center"><Avatar name={u.full_name} size={36} />
          <div className="flex-1"><p className="text-sm font-medium">{u.full_name}</p><p className="text-xs text-ink-muted">{timeAgo(u.created_at)} ro'yxatdan o'tgan</p></div>
          <Badge tone={u.status === "active" ? "brand" : "rose"}>{u.status === "active" ? "Faol" : "To'xtatilgan"}</Badge>
          <UserActions id={u.id} status={u.status} role={u.role} /></div>))}</Card>}
    </>
  );
}
