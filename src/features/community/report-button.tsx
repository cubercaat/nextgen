"use client";
import * as React from "react";
import { Flag } from "lucide-react";
import { Button } from "@/components/ui";
import { useActionToast } from "@/components/ui/toast";
import { reportContent } from "./actions";

const REASONS = [["spam", "Spam"], ["harassment", "Haqorat yoki ta'qib"], ["fraud", "Firibgarlik"], ["inappropriate", "Nomaqbul kontent"], ["misinformation", "Noto'g'ri ma'lumot"], ["security_disclosure", "Zaiflik oshkor qilingan"], ["other", "Boshqa"]];

export function ReportButton({ targetType, targetId }: { targetType: "post" | "comment" | "idea" | "opportunity" | "user" | "message" | "submission" | "research" | "dataset" | "publication" | "feed_post" | "feed_comment"; targetId: string }) {
  const [open, setOpen] = React.useState(false);
  const [reason, setReason] = React.useState("");
  const [details, setDetails] = React.useState("");
  const [pending, start] = React.useTransition();
  const show = useActionToast();
  return (
    <>
      <button onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-ink-faint hover:bg-canvas hover:text-rose-600">
        <Flag className="h-3.5 w-3.5" />Shikoyat qilish
      </button>
      {open && (
        <div className="fixed inset-0 z-[60] grid place-items-end bg-ink/30 p-0 backdrop-blur-[2px] sm:place-items-center sm:p-4" role="dialog" aria-modal onClick={() => setOpen(false)}>
          <div className="w-full max-w-md animate-fade-up rounded-t-3xl bg-white p-6 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-semibold">Shikoyat qilish</h3>
            <p className="mt-1 text-sm text-ink-muted">Nima noto'g'ri? Moderatorlar ko'rib chiqadi.</p>
            <div className="mt-4 grid gap-2">
              {REASONS.map(([v, l]) => (
                <label key={v} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm ${reason === v ? "border-brand-600 bg-brand-50" : "border-line"}`}>
                  <input type="radio" name="reason" value={v} checked={reason === v} onChange={() => setReason(v)} className="accent-brand-600" />{l}</label>
              ))}
            </div>
            <textarea className="textarea mt-3 text-sm" placeholder="Qo'shimcha izoh (ixtiyoriy)" value={details} onChange={(e) => setDetails(e.target.value)} maxLength={1000} />
            <div className="mt-5 flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setOpen(false)}>Bekor qilish</Button>
              <Button variant="danger" disabled={!reason} loading={pending}
                onClick={() => start(async () => { if (show(await reportContent({ targetType, targetId, reason, details }))) setOpen(false); })}>Yuborish</Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
