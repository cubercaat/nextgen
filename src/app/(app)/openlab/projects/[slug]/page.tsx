import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, BookMarked, CheckCircle2, Circle, Lightbulb, Lock, MapPin, NotebookPen, ShieldCheck, Target, Users } from "lucide-react";
import { Avatar, Badge, Card, CardHeader, LinkButton, Progress } from "@/components/ui";
import { DemoBadge } from "@/components/ui/badges";
import { ActionForm, FieldError } from "@/components/shared/action-form";
import { StatusBadge } from "@/features/openlab/research-card";
import { AddToPortfolio, RequestDecision } from "@/features/openlab/client";
import { addNotebookEntry, requestJoinResearch } from "@/features/openlab/actions";
import { ReportButton } from "@/features/community/report-button";
import { requireViewer } from "@/lib/session";
import { getNotebook, getResearch, listPublications, researchRequests } from "@/lib/data/openlab";
import { RESEARCH_ROLES, RESEARCH_STATUS, regionName, researchCategoryLabel, researchRoleLabel } from "@/lib/i18n/labels";
import { formatDate, safeUrl, timeAgo } from "@/lib/utils";

const KIND_LABEL: Record<string, string> = { note: "Eslatma", hypothesis: "Gipoteza", methodology: "Metodologiya", observation: "Kuzatuv", experiment: "Tajriba jurnali", data_ref: "Ma'lumot havolasi", progress: "Progress" };
const KIND_TONE: Record<string, string> = { hypothesis: "bg-violet-50 text-violet-700", methodology: "bg-sky-50 text-sky-700", observation: "bg-amber-50 text-amber-700", experiment: "bg-rose-50 text-rose-700", progress: "bg-brand-50 text-brand-700" };

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { profile } = await requireViewer();
  const r = await getResearch(slug);
  if (!r) notFound();
  const member = r.members.find((m) => m.user_id === profile.id);
  const isLead = r.owner_id === profile.id;
  const [notebook, requests, pubs] = await Promise.all([member ? getNotebook(r.id) : Promise.resolve(null), isLead ? researchRequests(r.id) : Promise.resolve([]), listPublications()]);
  const results = pubs.filter((p) => p.project_id === r.id);
  const statusIdx = RESEARCH_STATUS.findIndex((s) => s.value === r.status);

  return (
    <div>
      <Link href="/openlab/projects" className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink"><ArrowLeft className="h-4 w-4" />Loyihalar</Link>
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Card className="p-6 sm:p-8">
            <div className="flex flex-wrap gap-1.5"><StatusBadge s={r.status} /><Badge>{researchCategoryLabel(r.category)}</Badge>{r.is_demo && <DemoBadge />}</div>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-[28px]">{r.title}</h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-muted"><span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{regionName(r.region_code)}</span><span>Rahbar: {r.owner_name}</span><span>{formatDate(r.created_at)}</span></p>
            <div className="mt-6 flex items-center gap-1">{RESEARCH_STATUS.map((s, i) => (
              <div key={s.value} className="flex-1"><div className={`h-1.5 rounded-full ${i <= statusIdx ? "bg-brand-600" : "bg-slate-200"}`} />
                <p className={`mt-1.5 hidden text-[11px] sm:block ${i === statusIdx ? "font-semibold text-ink" : "text-ink-faint"}`}>{s.label}</p></div>))}</div>
            <div className="mt-7 rounded-2xl bg-brand-50/70 p-5 ring-1 ring-brand-200/60"><p className="eyebrow text-brand-700">Tadqiqot savoli</p><p className="mt-2 text-lg font-medium leading-snug">{r.research_question}</p></div>
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              <div><p className="eyebrow">Muammo</p><p className="mt-2 text-[15px] text-ink-soft">{r.problem}</p></div>
              <div><p className="eyebrow">Metodologiya</p><p className="mt-2 text-[15px] text-ink-soft">{r.methodology}</p></div>
              {r.objectives.length > 0 && <div><p className="eyebrow">Maqsadlar</p><ul className="mt-2 space-y-1.5">{r.objectives.map((o) => <li key={o} className="flex gap-2 text-[15px] text-ink-soft"><Target className="mt-1 h-3.5 w-3.5 shrink-0 text-brand-600" />{o}</li>)}</ul></div>}
              {r.expected_outcomes && <div><p className="eyebrow">Kutilayotgan natija</p><p className="mt-2 text-[15px] text-ink-soft">{r.expected_outcomes}</p></div>}
            </div>
            {r.involves_human_participants && (
              <div className="mt-6 flex gap-3 rounded-2xl border border-line p-4 text-sm"><ShieldCheck className="h-5 w-5 shrink-0 text-brand-700" />
                <div><p className="font-medium">Odamlar ishtirok etadi — rozilik rejasi</p><p className="mt-1 text-ink-muted">{r.consent_plan}</p></div></div>
            )}
          </Card>

          <Card>
            <CardHeader icon={<BookMarked className="h-[18px] w-[18px]" />} title="Ma'lumot manbalari va vaqt jadvali" />
            <div className="grid gap-6 p-5 sm:grid-cols-2 sm:p-6">
              <div>{r.data_sources.length ? <ul className="space-y-3">{r.data_sources.map((d) => (
                <li key={d.label} className="text-sm"><p className="font-medium">{safeUrl(d.url) ? <a href={safeUrl(d.url)!} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-brand-700 hover:underline">{d.label}<ArrowUpRight className="h-3.5 w-3.5" /></a> : d.label}</p>
                  <p className="text-xs text-ink-muted">Litsenziya: {d.license ?? "ko'rsatilmagan"}</p></li>))}</ul>
                : <p className="text-sm text-ink-muted">Manba hali qo'shilmagan.</p>}</div>
              <ul className="space-y-2.5">{r.timeline.map((t) => (
                <li key={t.title} className="flex items-center gap-2.5 text-sm">{t.done ? <CheckCircle2 className="h-4 w-4 text-brand-600" /> : <Circle className="h-4 w-4 text-ink-faint" />}
                  <span className={t.done ? "text-ink-faint line-through" : ""}>{t.title}</span><span className="ml-auto text-xs text-ink-faint">{formatDate(t.due)}</span></li>))}
                {!r.timeline.length && <li className="text-sm text-ink-muted">Vaqt jadvali yo'q.</li>}</ul>
            </div>
          </Card>

          <Card>
            <CardHeader icon={<NotebookPen className="h-[18px] w-[18px]" />} title="Tadqiqot daftari" subtitle="Vaqt belgili, o'zgartirib bo'lmaydigan yozuvlar tarixi" />
            {notebook ? (
              <div className="p-5 sm:p-6">
                <ActionForm action={addNotebookEntry} submitLabel="Yozish" className="mb-6 space-y-3 rounded-2xl bg-canvas p-4" resetOnSuccess>
                  <input type="hidden" name="project_id" value={r.id} />
                  <div className="grid gap-3 sm:grid-cols-[180px_1fr]">
                    <select name="kind" className="input h-10 text-sm">{Object.entries(KIND_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
                    <input name="title" className="input h-10 text-sm" placeholder="Sarlavha" />
                  </div>
                  <textarea name="body" rows={3} className="textarea text-sm" placeholder="Kuzatuv, gipoteza, tajriba natijasi…" /><FieldError name="body" />
                </ActionForm>
                <ol className="relative space-y-5 border-l border-line pl-6">
                  {notebook.map((e) => (
                    <li key={e.id} className="relative">
                      <span className="absolute -left-[31px] top-1 h-3 w-3 rounded-full border-2 border-white bg-brand-600 ring-1 ring-line" />
                      <div className="flex flex-wrap items-center gap-2 text-xs"><span className={`rounded-md px-1.5 py-0.5 font-medium ${KIND_TONE[e.kind] ?? "bg-slate-100 text-slate-700"}`}>{KIND_LABEL[e.kind]}</span>
                        <span className="text-ink-faint">{e.author_name} · {timeAgo(e.created_at)}</span></div>
                      <p className="mt-1.5 font-medium">{e.title}</p><p className="mt-1 whitespace-pre-line text-sm text-ink-soft">{e.body}</p>
                    </li>
                  ))}
                  {!notebook.length && <li className="text-sm text-ink-muted">Daftar bo'sh.</li>}
                </ol>
              </div>
            ) : <div className="flex items-center gap-3 p-6 text-sm text-ink-muted"><Lock className="h-4 w-4" />Daftar faqat jamoa a'zolariga ochiq.</div>}
          </Card>

          {isLead && (
            <Card>
              <CardHeader title="Qo'shilish so'rovlari" subtitle="Faqat loyiha rahbariga ko'rinadi" />
              <div className="divide-y divide-line">{requests.length ? requests.map((q) => (
                <div key={q.id} className="flex items-center gap-3 p-5"><Avatar name={q.user_name} size={34} />
                  <div className="min-w-0 flex-1"><p className="text-sm font-medium">{q.user_name} · <span className="text-brand-700">{researchRoleLabel(q.role as never)}</span></p><p className="text-sm text-ink-muted">{q.message}</p></div>
                  {q.status === "pending" ? <RequestDecision id={q.id} /> : <Badge>{q.status}</Badge>}</div>))
                : <p className="p-5 text-sm text-ink-muted">So'rov yo'q.</p>}</div>
            </Card>
          )}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <Card className="p-5">
            <div className="flex items-baseline justify-between"><p className="text-sm font-semibold">Progress</p><span className="text-xl font-semibold text-brand-700">{r.progress}%</span></div>
            <Progress value={r.progress} className="mt-2" />
            <p className="mt-5 flex items-center gap-2 text-sm font-semibold"><Users className="h-4 w-4" />Jamoa · {r.members.length}</p>
            <ul className="mt-3 space-y-2.5">{r.members.map((m) => <li key={m.user_id} className="flex items-center gap-2.5"><Avatar name={m.full_name} size={30} /><div><p className="text-sm font-medium">{m.full_name}</p><p className="text-xs text-ink-muted">{researchRoleLabel(m.role)}</p></div></li>)}</ul>
            {r.required_skills.length > 0 && <div className="mt-4 flex flex-wrap gap-1.5">{r.required_skills.map((s) => <Badge key={s}>{s}</Badge>)}</div>}
          </Card>
          {!member && ["proposed", "recruiting", "active"].includes(r.status) && (
            <Card className="p-5"><p className="font-semibold">Jamoaga qo'shilish</p>
              <ActionForm action={requestJoinResearch} submitLabel="So'rov yuborish" className="mt-3 space-y-3">
                <input type="hidden" name="project_id" value={r.id} />
                <select name="role" className="input">{(r.open_roles.length ? RESEARCH_ROLES.filter((x) => r.open_roles.includes(x.value)) : RESEARCH_ROLES.filter((x) => x.value !== "lead")).map((x) => <option key={x.value} value={x.value}>{x.label}</option>)}</select>
                <textarea name="message" rows={3} className="textarea text-sm" placeholder="Qanday hissa qo'sha olasiz?" /><FieldError name="message" />
              </ActionForm></Card>
          )}
          <Card className="space-y-2 p-5">
            <p className="mb-1 text-sm font-semibold">NEXTGEN bilan bog'lash</p>
            {member && <AddToPortfolio id={r.id} />}
            <LinkButton href={`/ideas/new?from=${r.id}&title=${encodeURIComponent(r.title)}`} variant="secondary" size="sm" className="w-full"><Lightbulb className="h-4 w-4" />Natijadan startap g'oyasi</LinkButton>
            {member && <LinkButton href={`/openlab/publications/new?project=${r.id}`} variant="secondary" size="sm" className="w-full"><BookMarked className="h-4 w-4" />Natijani nashr qilish</LinkButton>}
          </Card>
          {results.length > 0 && <Card className="p-5"><p className="text-sm font-semibold">Nashr etilgan natijalar</p>
            {results.map((p) => <Link key={p.id} href={`/openlab/publications/${p.slug}`} className="mt-2 block text-sm text-brand-700 hover:underline">{p.title}</Link>)}</Card>}
          <div className="flex justify-center"><ReportButton targetType="research" targetId={r.id} /></div>
        </aside>
      </div>
    </div>
  );
}
