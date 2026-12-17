"use client";
import * as React from "react";
import { ChevronUp, Plus, Check, X } from "lucide-react";
import { Button } from "@/components/ui";
import { useActionToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { addTask, decideApplication, moveTask, voteIdea } from "./actions";
import type { ProjectTask } from "@/types";

export function VoteButton({ id, count, voted, disabled }: { id: string; count: number; voted: boolean; disabled?: boolean }) {
  const [on, setOn] = React.useState(voted);
  const [n, setN] = React.useState(count);
  const [, start] = React.useTransition();
  const show = useActionToast();
  return (
    <button disabled={disabled} aria-pressed={on} onClick={(e) => { e.preventDefault(); const v = !on; setOn(v); setN((x) => x + (v ? 1 : -1));
        start(async () => { if (!show(await voteIdea(id, v))) { setOn(!v); setN((x) => x + (v ? -1 : 1)); } }); }}
      className={cn("flex h-14 w-12 shrink-0 flex-col items-center justify-center rounded-xl border text-sm font-semibold transition",
        on ? "border-brand-600 bg-brand-50 text-brand-700" : "border-line bg-white text-ink-soft hover:border-line-strong", disabled && "opacity-50")}>
      <ChevronUp className="h-4 w-4" />{n}
    </button>
  );
}

const COLS = [["todo", "Qilinadi"], ["in_progress", "Jarayonda"], ["done", "Bajarildi"]] as const;
export function TaskBoard({ projectId, tasks: initial, canEdit }: { projectId: string; tasks: ProjectTask[]; canEdit: boolean }) {
  const [tasks, setTasks] = React.useState(initial);
  const [title, setTitle] = React.useState("");
  const [pending, start] = React.useTransition();
  const show = useActionToast();
  const move = (t: ProjectTask, status: ProjectTask["status"]) => {
    const prev = t.status; setTasks((x) => x.map((y) => (y.id === t.id ? { ...y, status } : y)));
    start(async () => { if (!show(await moveTask(t.id, status))) setTasks((x) => x.map((y) => (y.id === t.id ? { ...y, status: prev } : y))); });
  };
  return (
    <div>
      {canEdit && (
        <form className="mb-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); start(async () => { if (show(await addTask(projectId, title))) setTitle(""); }); }}>
          <input className="input h-10 text-sm" placeholder="Yangi vazifa" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={200} />
          <Button size="sm" className="h-10" loading={pending} disabled={title.trim().length < 2}><Plus className="h-4 w-4" />Qo'shish</Button>
        </form>
      )}
      <div className="grid gap-3 md:grid-cols-3">
        {COLS.map(([k, l]) => (
          <div key={k} className="rounded-2xl bg-canvas p-3">
            <p className="mb-2 flex items-center justify-between px-1 text-xs font-semibold text-ink-muted">{l}<span>{tasks.filter((t) => t.status === k).length}</span></p>
            <div className="space-y-2">
              {tasks.filter((t) => t.status === k).map((t) => (
                <div key={t.id} className="rounded-xl bg-white p-3 text-sm shadow-card ring-1 ring-line">
                  <p className="font-medium">{t.title}</p>
                  <p className="mt-1 text-xs text-ink-muted">{t.assignee ?? "Biriktirilmagan"}{t.due_on && ` · ${t.due_on}`}</p>
                  {canEdit && (
                    <div className="mt-2 flex gap-1">
                      {COLS.filter(([c]) => c !== k).map(([c, cl]) => <button key={c} onClick={() => move(t, c)} className="rounded-md bg-canvas px-2 py-0.5 text-[11px] font-medium text-ink-muted hover:text-ink">→ {cl}</button>)}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function DecideButtons({ id }: { id: string }) {
  const [done, setDone] = React.useState<null | boolean>(null);
  const [pending, start] = React.useTransition();
  const show = useActionToast();
  if (done !== null) return <span className="text-sm font-medium text-ink-muted">{done ? "Qabul qilindi" : "Rad etildi"}</span>;
  return (
    <div className="flex gap-2">
      <Button size="sm" variant="secondary" disabled={pending} onClick={() => start(async () => { if (show(await decideApplication(id, false))) setDone(false); })}><X className="h-4 w-4" />Rad</Button>
      <Button size="sm" disabled={pending} onClick={() => start(async () => { if (show(await decideApplication(id, true))) setDone(true); })}><Check className="h-4 w-4" />Qabul</Button>
    </div>
  );
}
