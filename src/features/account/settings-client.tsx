"use client";
import * as React from "react";
import { Button } from "@/components/ui";
import { useActionToast } from "@/components/ui/toast";
import { deleteAccount, updatePreferences } from "./actions";

type Prefs = Parameters<typeof updatePreferences>[0];
const ROWS: [keyof Prefs, string, string][] = [
  ["notify_deadlines", "Muddat eslatmalari", "Saqlangan imkoniyat muddati yaqinlashganda"],
  ["notify_matches", "Yangi mos imkoniyatlar", "Profilingizga mos e'lonlar chiqqanda"],
  ["notify_messages", "Xabarlar", "Yangi shaxsiy yoki jamoa xabari"],
  ["notify_projects", "Loyiha faolligi", "Arizalar, takliflar va jamoa yangiliklari"],
  ["notify_email", "Email orqali ham yuborish", "Resend sozlangan bo'lsa"],
  ["show_portfolio_to_partners", "Portfolioni hamkorlarga ko'rsatish", "Tashkilotlar faqat siz ruxsat bergan portfolio ma'lumotini ko'radi"],
];

export function PreferencesForm({ initial }: { initial: Prefs }) {
  const [p, setP] = React.useState(initial);
  const [pending, start] = React.useTransition();
  const show = useActionToast();
  return (
    <div className="space-y-1">
      {ROWS.map(([k, l, d]) => (
        <label key={k} className="flex cursor-pointer items-center justify-between gap-4 rounded-xl p-3 hover:bg-canvas">
          <span><span className="block text-sm font-medium">{l}</span><span className="block text-xs text-ink-muted">{d}</span></span>
          <input type="checkbox" role="switch" checked={p[k] as boolean} onChange={(e) => setP({ ...p, [k]: e.target.checked })}
            className="peer h-6 w-11 shrink-0 cursor-pointer appearance-none rounded-full bg-slate-200 transition before:block before:h-5 before:w-5 before:translate-x-0.5 before:rounded-full before:bg-white before:shadow before:transition checked:bg-brand-600 checked:before:translate-x-[22px]" />
        </label>
      ))}
      <div className="grid gap-4 p-3 sm:grid-cols-2">
        <label className="text-sm"><span className="mb-1 block font-medium">Muddatdan necha kun oldin</span>
          <select className="input h-10" value={p.notify_deadline_days} onChange={(e) => setP({ ...p, notify_deadline_days: Number(e.target.value) })}>{[1, 3, 7, 14].map((n) => <option key={n} value={n}>{n} kun</option>)}</select></label>
        <label className="text-sm"><span className="mb-1 block font-medium">Kim xabar yoza oladi</span>
          <select className="input h-10" value={p.allow_messages_from} onChange={(e) => setP({ ...p, allow_messages_from: e.target.value as Prefs["allow_messages_from"] })}>
            <option value="connections">Faqat jamoadoshlar</option><option value="everyone">Hamma</option><option value="nobody">Hech kim</option></select></label>
      </div>
      <div className="flex justify-end p-3"><Button loading={pending} onClick={() => start(async () => { show(await updatePreferences(p)); })}>Saqlash</Button></div>
    </div>
  );
}

export function DeleteAccount() {
  const [v, setV] = React.useState("");
  const [pending, start] = React.useTransition();
  const show = useActionToast();
  return (
    <div className="space-y-3">
      <p className="text-sm text-ink-muted">Hisob va unga bog'liq barcha ma'lumotlar (profil, portfolio, arizalar kuzatuvi, xabarlar) butunlay o'chiriladi. Bu amalni qaytarib bo'lmaydi.</p>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input className="input" value={v} onChange={(e) => setV(e.target.value)} placeholder="Tasdiqlash uchun O'CHIRISH deb yozing" />
        <Button variant="danger" disabled={v !== "O'CHIRISH"} loading={pending} onClick={() => start(async () => { show(await deleteAccount(v)); })}>Hisobni o'chirish</Button>
      </div>
    </div>
  );
}
