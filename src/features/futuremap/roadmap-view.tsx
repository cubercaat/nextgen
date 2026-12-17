"use client";
import * as React from "react";
import { ArrowUpRight, CheckCircle2, Circle, Lock, GraduationCap, Hammer, Compass, Flag, FlaskConical, Sparkles } from "lucide-react";
import { Badge, Button, Progress } from "@/components/ui";
import { useActionToast } from "@/components/ui/toast";
import { cn, safeUrl } from "@/lib/utils";
import { toggleTask } from "./actions";
import type { Roadmap } from "@/types";

const KIND = { learn: { i: GraduationCap, l: "O'rganish" }, practice: { i: Hammer, l: "Amaliyot" }, opportunity: { i: Compass, l: "Imkoniyat" },
  milestone: { i: Flag, l: "Bosqich" }, research: { i: FlaskConical, l: "Tadqiqot" } } as const;

export function RoadmapView({ roadmap }: { roadmap: Roadmap }) {
  const [done, setDone] = React.useState<Record<string, boolean>>(() =>
    Object.fromEntries(roadmap.stages.flatMap((s) => s.tasks.map((t) => [t.id, !!t.completed_at]))));
  const [pending, start] = React.useTransition();
  const show = useActionToast();
  const stageState = (i: number) => {
    const s = roadmap.stages[i]; const all = s.tasks.every((t) => done[t.id]);
    const firstOpen = roadmap.stages.findIndex((x) => x.tasks.some((t) => !done[t.id]));
    return all ? "done" : i === firstOpen ? "current" : i < firstOpen || firstOpen === -1 ? "done" : "locked";
  };
  const currentIdx = roadmap.stages.findIndex((_, i) => stageState(i) === "current");
  const [selected, setSelected] = React.useState(currentIdx === -1 ? 0 : currentIdx);
  const total = roadmap.stages.flatMap((s) => s.tasks).length;
  const completed = Object.values(done).filter(Boolean).length;
  const pct = total ? Math.round((completed / total) * 100) : 0;
  const stage = roadmap.stages[selected];
  const nextTask = roadmap.stages[currentIdx]?.tasks.find((t) => !done[t.id]);

  const flip = (id: string) => {
    const v = !done[id]; setDone((d) => ({ ...d, [id]: v }));
    start(async () => { if (!show(await toggleTask(id, v))) setDone((d) => ({ ...d, [id]: !v })); });
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-5 xl:grid-cols-[1fr_320px]">
        <div className="card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-6 py-4">
            <div><p className="font-semibold">Sizning yo'lingiz</p><p className="text-sm text-ink-muted">{roadmap.stages.length} bosqich · ~{roadmap.estimated_weeks} hafta</p></div>
            <Badge tone={roadmap.generated_by === "ai" ? "violet" : "neutral"}>{roadmap.generated_by === "ai" ? <><Sparkles className="h-3 w-3" />AI</> : "Qoidalar asosida"}</Badge>
          </div>
          {/* Node timeline */}
          <div className="overflow-x-auto px-6 pb-6 pt-7">
            <div className="flex min-w-max items-center">
              {roadmap.stages.map((s, i) => {
                const st = stageState(i); const sd = s.tasks.filter((t) => done[t.id]).length;
                return (
                  <React.Fragment key={s.id}>
                    <button onClick={() => setSelected(i)} className="group flex flex-col items-center gap-2" aria-pressed={selected === i}>
                      <span className={cn("relative grid h-11 w-11 place-items-center rounded-full text-sm font-semibold transition",
                        st === "done" ? "bg-brand-600 text-white" : st === "current" ? "bg-white text-brand-800 ring-[3px] ring-brand-600" : "bg-slate-100 text-ink-faint",
                        selected === i && "scale-110 shadow-lift")}>
                        {st === "done" ? <CheckCircle2 className="h-5 w-5" /> : st === "locked" ? <Lock className="h-4 w-4" /> : `${Math.round((sd / s.tasks.length) * 100)}%`}
                      </span>
                    </button>
                    {i < roadmap.stages.length - 1 && <span className={cn("mx-2 h-[3px] w-24 rounded-full sm:w-32", stageState(i) === "done" ? "bg-brand-600" : "bg-line")} />}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
          {/* Stage cards */}
          <div className="grid gap-3 border-t border-line bg-canvas/60 p-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
            {roadmap.stages.map((s, i) => {
              const st = stageState(i);
              return (
                <button key={s.id} onClick={() => setSelected(i)}
                  className={cn("rounded-2xl border bg-white p-4 text-left transition", selected === i ? "border-brand-600 shadow-lift" : "border-line hover:border-line-strong", st === "locked" && "opacity-75")}>
                  <span className={cn("text-[10px] font-semibold uppercase tracking-wider", st === "done" ? "text-brand-700" : st === "current" ? "text-sky-700" : "text-ink-faint")}>
                    {st === "done" ? "Yakunlangan" : st === "current" ? "Joriy" : "Keyingi"}</span>
                  <p className="mt-1 font-semibold">{s.title}</p>
                  <p className="text-xs text-ink-muted">~{s.estimated_weeks} hafta</p>
                  <div className="mt-3 flex flex-wrap gap-1">{s.skills.slice(0, 3).map((k) => <span key={k} className="rounded-md bg-canvas px-1.5 py-0.5 text-[11px] text-ink-soft ring-1 ring-line">{k}</span>)}</div>
                </button>
              );
            })}
          </div>
        </div>
        <div className="space-y-5">
          <div className="card p-6 text-center">
            <p className="text-sm font-semibold">Keyingi qadam</p>
            <div className="mx-auto my-4 grid h-16 w-16 place-items-center rounded-full bg-brand-50 text-brand-700 ring-8 ring-brand-50/50"><Flag className="h-7 w-7" /></div>
            {nextTask ? <><p className="font-semibold">{nextTask.title}</p><p className="mt-1 text-sm text-ink-muted">{roadmap.stages[currentIdx]?.title}</p>
              <Button className="mt-5 w-full" loading={pending} onClick={() => flip(nextTask.id)}>Bajarildi deb belgilash</Button></>
              : <p className="text-sm text-ink-muted">Barcha vazifalar bajarildi! Yangi maqsad tanlang.</p>}
          </div>
          <div className="card p-6">
            <div className="flex items-baseline justify-between"><p className="text-sm font-semibold">Umumiy progress</p><span className="text-2xl font-semibold text-brand-700">{pct}%</span></div>
            <Progress value={pct} className="mt-3" />
            <p className="mt-2 text-xs text-ink-muted">{completed} / {total} vazifa bajarildi</p>
          </div>
        </div>
      </div>

      {stage && (
        <div className="card p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div><p className="eyebrow">Bosqich {selected + 1}</p><h3 className="mt-1 text-lg font-semibold">{stage.title}</h3><p className="mt-1 text-sm text-ink-muted">{stage.description}</p></div>
            <Badge>{stage.tasks.filter((t) => done[t.id]).length}/{stage.tasks.length}</Badge>
          </div>
          <ul className="mt-5 divide-y divide-line rounded-2xl border border-line">
            {stage.tasks.map((t) => {
              const K = KIND[t.kind]; const url = safeUrl(t.resource_url);
              return (
                <li key={t.id} className="flex items-center gap-3 p-3.5 sm:p-4">
                  <button onClick={() => flip(t.id)} aria-label={done[t.id] ? "Bajarilmagan qilish" : "Bajarildi"} className="shrink-0">
                    {done[t.id] ? <CheckCircle2 className="h-6 w-6 text-brand-600" /> : <Circle className="h-6 w-6 text-ink-faint hover:text-brand-600" />}
                  </button>
                  <div className="min-w-0 flex-1"><p className={cn("text-[15px]", done[t.id] && "text-ink-faint line-through")}>{t.title}</p>
                    <p className="mt-0.5 flex items-center gap-1 text-xs text-ink-muted"><K.i className="h-3.5 w-3.5" />{K.l}</p></div>
                  {url && <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-sm font-medium text-brand-700 hover:bg-brand-50">Resurs<ArrowUpRight className="h-3.5 w-3.5" /></a>}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
