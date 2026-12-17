"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import { Bar, BarChart, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui";
import { useActionToast } from "@/components/ui/toast";
import { evaluateSubmission } from "@/features/proofit/actions";
import { moderateOpenLab, moderateOpportunity, resolveReport, setUserRole, setUserStatus } from "./actions";
import type { ActionResult, Challenge } from "@/types";

function useRun() {
  const [pending, start] = React.useTransition();
  const show = useActionToast(); const router = useRouter();
  const [done, setDone] = React.useState<string | null>(null);
  const run = (label: string, fn: () => Promise<ActionResult>, confirmText?: string) => {
    if (confirmText && !window.confirm(confirmText)) return;
    start(async () => { if (show(await fn())) { setDone(label); router.refresh(); } });
  };
  return { pending, run, done };
}

export function OppActions({ id }: { id: string }) {
  const { pending, run, done } = useRun();
  if (done) return <span className="text-sm text-ink-muted">{done}</span>;
  return (
    <div className="flex flex-wrap gap-2">
      <Button size="sm" disabled={pending} onClick={() => run("Tasdiqlandi", () => moderateOpportunity(id, "verify"))}>Manba tekshirildi · Tasdiqlash</Button>
      <Button size="sm" variant="secondary" disabled={pending} onClick={() => run("Chop etildi", () => moderateOpportunity(id, "approve"))}>Tasdiqlanmagan holda chop etish</Button>
      <Button size="sm" variant="ghost" disabled={pending} onClick={() => { const r = window.prompt("Rad etish sababi"); if (r) run("Rad etildi", () => moderateOpportunity(id, "reject", r)); }}>Rad etish</Button>
    </div>
  );
}

export function ReportActions({ id }: { id: string }) {
  const { pending, run, done } = useRun();
  if (done) return <span className="text-sm text-ink-muted">{done}</span>;
  return (
    <div className="flex gap-2">
      <Button size="sm" variant="danger" disabled={pending} onClick={() => run("Yashirildi", () => resolveReport(id, "hide"), "Kontentni yashirasizmi?")}>Yashirish</Button>
      <Button size="sm" variant="secondary" disabled={pending} onClick={() => run("Yopildi", () => resolveReport(id, "dismiss"))}>Asossiz</Button>
    </div>
  );
}

export function UserActions({ id, status, role }: { id: string; status: string; role: string }) {
  const { pending, run } = useRun();
  return (
    <div className="flex flex-wrap items-center gap-2">
      <select defaultValue={role} disabled={pending} className="input h-9 w-auto text-sm" aria-label="Rol"
        onChange={(e) => run("Rol", () => setUserRole(id, e.target.value as "user"), `Rolni ${e.target.value} ga o'zgartirasizmi?`)}>
        {["user", "mentor", "partner", "moderator", "admin"].map((r) => <option key={r}>{r}</option>)}</select>
      {status === "active"
        ? <Button size="sm" variant="ghost" className="text-rose-700" disabled={pending} onClick={() => { const r = window.prompt("To'xtatish sababi"); if (r) run("To'xtatildi", () => setUserStatus(id, "suspended", r)); }}>To'xtatish</Button>
        : <Button size="sm" variant="secondary" disabled={pending} onClick={() => run("Tiklandi", () => setUserStatus(id, "active", "Admin tikladi"))}>Tiklash</Button>}
    </div>
  );
}

export function OpenLabActions({ kind, id }: { kind: "dataset" | "mentor" | "organization"; id: string }) {
  const { pending, run, done } = useRun();
  if (done) return <span className="text-sm text-ink-muted">{done}</span>;
  return (
    <div className="flex flex-wrap gap-2">
      <Button size="sm" disabled={pending} onClick={() => run("Tasdiqlandi", () => moderateOpenLab(kind, id, "approve"))}>{kind === "dataset" ? "Chop etish" : "Tasdiqlash"}</Button>
      {kind === "dataset" && <Button size="sm" variant="secondary" disabled={pending} onClick={() => run("Rasmiy", () => moderateOpenLab(kind, id, "official"), "Nashriyotchi rasmiy ekanini tekshirdingizmi?")}>Rasmiy manba</Button>}
      <Button size="sm" variant="ghost" disabled={pending} onClick={() => run("Rad etildi", () => moderateOpenLab(kind, id, "reject"))}>Rad etish</Button>
    </div>
  );
}

export function EvaluateForm({ submissionId, challenge }: { submissionId: string; challenge: Challenge }) {
  const [scores, setScores] = React.useState<Record<string, number>>({});
  const [feedback, setFeedback] = React.useState("");
  const { pending, run, done } = useRun();
  if (done) return <p className="text-sm text-brand-700">{done}</p>;
  const total = challenge.evaluation_criteria.reduce((n, c) => n + ((scores[c.key] ?? 0) / 5) * c.weight, 0) / (challenge.evaluation_criteria.reduce((n, c) => n + c.weight, 0) || 1) * 100;
  return (
    <div className="space-y-3">
      {challenge.evaluation_criteria.map((c) => (
        <div key={c.key} className="flex items-center justify-between gap-3 text-sm"><span>{c.label} <span className="text-ink-faint">· {c.weight}%</span></span>
          <div className="flex gap-1">{[0, 1, 2, 3, 4, 5].map((n) => <button key={n} type="button" onClick={() => setScores((s) => ({ ...s, [c.key]: n }))}
            className={`h-8 w-8 rounded-lg text-sm font-medium ring-1 ${scores[c.key] === n ? "bg-brand-600 text-white ring-brand-600" : "ring-line hover:bg-canvas"}`}>{n}</button>)}</div></div>))}
      <textarea className="textarea text-sm" rows={3} placeholder="Izoh: nima yaxshi, nimani yaxshilash kerak (kamida 20 belgi)" value={feedback} onChange={(e) => setFeedback(e.target.value)} />
      <div className="flex flex-wrap items-center justify-between gap-2"><span className="text-sm">Hisoblangan baho: <b>{Math.round(total * 10) / 10}</b>/100</span>
        <div className="flex gap-2">
          <Button size="sm" variant="secondary" disabled={pending} onClick={() => run("Tuzatishga qaytarildi", () => evaluateSubmission({ submissionId, scores, feedback, needsChanges: true }))}>Tuzatishga qaytarish</Button>
          <Button size="sm" disabled={pending} onClick={() => run("Baholandi", () => evaluateSubmission({ submissionId, scores, feedback, needsChanges: false }))}>Bahoni saqlash</Button></div></div>
    </div>
  );
}

export function GrowthChart({ data }: { data: { w: string; users: number }[] }) {
  return <div className="h-56"><ResponsiveContainer><LineChart data={data} margin={{ left: -16, right: 8, top: 8 }}>
    <XAxis dataKey="w" tick={{ fontSize: 12, fill: "#98A2B3" }} axisLine={false} tickLine={false} /><YAxis tick={{ fontSize: 12, fill: "#98A2B3" }} axisLine={false} tickLine={false} /><Tooltip />
    <Line dataKey="users" name="Foydalanuvchilar" stroke="#087F67" strokeWidth={2.5} dot={false} /></LineChart></ResponsiveContainer></div>;
}
export function ModulesChart({ data }: { data: { m: string; v: number }[] }) {
  return <div className="h-56"><ResponsiveContainer><BarChart data={data} layout="vertical" margin={{ left: 30, right: 8 }}>
    <XAxis type="number" hide /><YAxis type="category" dataKey="m" tick={{ fontSize: 12, fill: "#667085" }} axisLine={false} tickLine={false} width={90} /><Tooltip />
    <Bar dataKey="v" name="Faollik" fill="#087F67" radius={[0, 6, 6, 0]} /></BarChart></ResponsiveContainer></div>;
}
