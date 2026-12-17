import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2, Circle, Target, Users, Wrench, ArrowUpRight } from "lucide-react";
import { Avatar, Badge, Card, CardHeader, Progress } from "@/components/ui";
import { DemoBadge } from "@/components/ui/badges";
import { ActionForm, FieldError } from "@/components/shared/action-form";
import { DecideButtons, TaskBoard, VoteButton } from "@/features/ideas/client";
import { applyToProject } from "@/features/ideas/actions";
import { ReportButton } from "@/features/community/report-button";
import { requireViewer } from "@/lib/session";
import { getIdea, projectApplications } from "@/lib/data/modules";
import { IDEA_CATEGORY_UZ, STAGES, stageLabel } from "@/lib/i18n/labels";
import { formatDate, safeUrl } from "@/lib/utils";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { profile } = await requireViewer();
  const data = await getIdea(id, profile.id);
  if (!data) notFound();
  const { idea: i, project: pr } = data;
  const member = pr?.members.find((m) => m.user_id === profile.id);
  const isOwner = member?.role === "owner" || member?.role === "maintainer";
  const apps = isOwner && pr ? await projectApplications(pr.id) : [];
  const stageIdx = STAGES.findIndex((s) => s.value === (pr?.stage ?? i.stage));

  return (
    <div>
      <Link href="/ideas" className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink"><ArrowLeft className="h-4 w-4" />IDEA FACTORY</Link>
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Card className="p-6 sm:p-8">
            <div className="flex gap-4">
              <VoteButton id={i.id} count={i.vote_count} voted={!!i.has_voted} disabled={i.author.id === profile.id} />
              <div className="min-w-0">
                <div className="flex flex-wrap gap-1.5"><Badge>{IDEA_CATEGORY_UZ[i.category] ?? i.category}</Badge>{i.is_demo && <DemoBadge />}</div>
                <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-[28px]">{i.title}</h1>
                <p className="mt-2 flex items-center gap-2 text-sm text-ink-muted"><Avatar name={i.author.full_name} size={22} />{i.author.full_name} · {formatDate(i.created_at)}</p>
              </div>
            </div>
            {/* Stage track */}
            <div className="mt-7 flex items-center">
              {STAGES.map((s, k) => (
                <div key={s.value} className="flex flex-1 items-center last:flex-none">
                  <div className="flex flex-col items-center gap-1.5" title={s.label}>
                    <span className={`h-3 w-3 rounded-full ${k <= stageIdx ? "bg-brand-600" : "bg-slate-200"} ${k === stageIdx ? "ring-4 ring-brand-100" : ""}`} />
                    <span className={`hidden text-[11px] sm:block ${k === stageIdx ? "font-semibold text-brand-800" : "text-ink-faint"}`}>{s.label}</span>
                  </div>
                  {k < STAGES.length - 1 && <span className={`mx-1 mb-0 h-0.5 flex-1 sm:mb-5 ${k < stageIdx ? "bg-brand-600" : "bg-slate-200"}`} />}
                </div>
              ))}
            </div>
            <div className="mt-8 grid gap-6 sm:grid-cols-2">
              <div><p className="eyebrow">Muammo</p><p className="mt-2 text-[15px] text-ink-soft">{i.problem}</p></div>
              <div><p className="eyebrow">Yechim</p><p className="mt-2 text-[15px] text-ink-soft">{i.solution}</p></div>
              <div><p className="eyebrow">Auditoriya</p><p className="mt-2 text-[15px] text-ink-soft">{i.audience}</p></div>
              {i.required_skills.length > 0 && <div><p className="eyebrow">Ko'nikmalar</p><div className="mt-2 flex flex-wrap gap-1.5">{i.required_skills.map((s) => <Badge key={s}>{s}</Badge>)}</div></div>}
            </div>
          </Card>

          {pr && (
            <Card>
              <CardHeader icon={<Wrench className="h-[18px] w-[18px]" />} title="Loyiha maydoni" subtitle={`${stageLabel(pr.stage)} · ${pr.progress}%`}
                action={<div className="w-28"><Progress value={pr.progress} /></div>} />
              <div className="space-y-6 p-5 sm:p-6">
                <div>
                  <p className="mb-3 flex items-center gap-2 text-sm font-semibold"><Target className="h-4 w-4" />Bosqichlar</p>
                  <ul className="space-y-2">{pr.milestones.map((m) => (
                    <li key={m.title} className="flex items-center gap-2.5 text-sm">{m.done ? <CheckCircle2 className="h-4 w-4 text-brand-600" /> : <Circle className="h-4 w-4 text-ink-faint" />}
                      <span className={m.done ? "text-ink-faint line-through" : ""}>{m.title}</span>{m.due && <span className="ml-auto text-xs text-ink-faint">{formatDate(m.due)}</span>}</li>))}
                    {!pr.milestones.length && <li className="text-sm text-ink-muted">Hali bosqich qo'shilmagan.</li>}</ul>
                </div>
                {member ? <TaskBoard projectId={pr.id} tasks={pr.tasks} canEdit={!!member} />
                  : <p className="rounded-xl bg-canvas p-4 text-sm text-ink-muted">Vazifalar taxtasi faqat jamoa a'zolariga ko'rinadi.</p>}
                {pr.resources.length > 0 && <div className="flex flex-wrap gap-2">{pr.resources.map((r) => safeUrl(r.url) && <a key={r.url} href={safeUrl(r.url)!} target="_blank" rel="noopener noreferrer" className="chip">{r.label}<ArrowUpRight className="h-3.5 w-3.5" /></a>)}</div>}
              </div>
            </Card>
          )}

          {isOwner && (
            <Card>
              <CardHeader title="Jamoaga arizalar" subtitle="Faqat loyiha egasiga ko'rinadi" />
              <div className="divide-y divide-line">
                {apps.length ? apps.map((a) => (
                  <div key={a.id} className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center">
                    <Avatar name={a.user_name} size={36} />
                    <div className="flex-1"><p className="text-sm font-medium">{a.user_name} · <span className="text-brand-700">{a.role_title}</span></p><p className="text-sm text-ink-muted">{a.message}</p></div>
                    {a.status === "pending" ? <DecideButtons id={a.id} /> : <Badge>{a.status === "accepted" ? "Qabul qilingan" : "Rad etilgan"}</Badge>}
                  </div>
                )) : <p className="p-5 text-sm text-ink-muted">Hozircha ariza yo'q.</p>}
              </div>
            </Card>
          )}
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          {pr && (
            <Card className="p-5">
              <p className="flex items-center gap-2 text-sm font-semibold"><Users className="h-4 w-4" />Jamoa · {pr.members.length}</p>
              <ul className="mt-3 space-y-2.5">{pr.members.map((m) => (
                <li key={m.user_id} className="flex items-center gap-2.5"><Avatar name={m.full_name} size={32} /><div><p className="text-sm font-medium">{m.full_name}</p><p className="text-xs text-ink-muted">{m.title ?? m.role}</p></div></li>))}</ul>
            </Card>
          )}
          {pr && !member && (
            <Card className="p-5">
              <p className="font-semibold">Jamoaga qo'shilish</p>
              <ActionForm action={applyToProject} submitLabel="Ariza yuborish" className="mt-3 space-y-3">
                <input type="hidden" name="project_id" value={pr.id} />
                <select name="role_title" className="input">{(i.team_roles.length ? i.team_roles : ["Hamkor"]).map((r) => <option key={r}>{r}</option>)}</select>
                <textarea name="message" rows={4} className="textarea text-sm" placeholder="Nima bilan yordam bera olasiz? Tajribangiz?" /><FieldError name="message" />
              </ActionForm>
            </Card>
          )}
          <div className="flex justify-center"><ReportButton targetType="idea" targetId={i.id} /></div>
        </aside>
      </div>
    </div>
  );
}
