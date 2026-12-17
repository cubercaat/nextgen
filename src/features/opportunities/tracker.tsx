"use client";
import * as React from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui";
import { useActionToast } from "@/components/ui/toast";
import { APP_STATUSES } from "@/lib/i18n/labels";
import { cn } from "@/lib/utils";
import { setApplicationStatus } from "./actions";
import type { ApplicationStatus } from "@/types";

export function StatusSelect({ id, initial, compact }: { id: string; initial: ApplicationStatus | null; compact?: boolean }) {
  const [v, setV] = React.useState<ApplicationStatus | "">(initial ?? "");
  const [pending, start] = React.useTransition();
  const show = useActionToast();
  return (
    <select value={v} disabled={pending} aria-label="Ariza holati"
      onChange={(e) => { const prev = v; const next = e.target.value as ApplicationStatus; setV(next);
        start(async () => { if (!show(await setApplicationStatus(id, next))) setV(prev); }); }}
      className={cn("input pr-8", compact ? "h-9 text-sm" : "")}>
      {!initial && <option value="">Holatni tanlang…</option>}
      {APP_STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
    </select>
  );
}

export function TrackerPanel({ id, initial, initialNotes }: { id: string; initial: ApplicationStatus | null; initialNotes: string | null }) {
  const [notes, setNotes] = React.useState(initialNotes ?? "");
  const [status, setStatus] = React.useState<ApplicationStatus>(initial ?? "saved");
  const [pending, start] = React.useTransition();
  const show = useActionToast();
  const idx = APP_STATUSES.findIndex((s) => s.value === status);
  return (
    <div className="space-y-4">
      <ol className="space-y-1">
        {APP_STATUSES.slice(0, 6).map((s, i) => (
          <li key={s.value}>
            <button type="button" onClick={() => setStatus(s.value)}
              className={cn("flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left text-sm transition", s.value === status ? "bg-brand-50 font-medium text-brand-800" : "hover:bg-canvas")}>
              <span className={cn("grid h-6 w-6 place-items-center rounded-full text-[11px] font-semibold", i < idx || s.value === status ? "bg-brand-600 text-white" : "bg-slate-100 text-ink-faint")}>
                {i < idx ? <Check className="h-3.5 w-3.5" /> : i + 1}</span>{s.label}
            </button>
          </li>
        ))}
        <li className="flex gap-2 pt-1">
          {APP_STATUSES.slice(6).map((s) => (
            <button key={s.value} type="button" onClick={() => setStatus(s.value)} className={cn("chip h-8 text-xs", s.value === status && "chip-active")}>{s.label}</button>
          ))}
        </li>
      </ol>
      <textarea className="textarea min-h-24 text-sm" placeholder="Shaxsiy eslatmalar (faqat sizga ko'rinadi)" value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={2000} />
      <Button className="w-full" loading={pending} onClick={() => start(async () => { show(await setApplicationStatus(id, status, notes)); })}>Kuzatuvni saqlash</Button>
      <p className="text-xs text-ink-faint">Bu faqat shaxsiy kuzatuv. NEXTGEN arizangizni tashkilotga yubormaydi.</p>
    </div>
  );
}
