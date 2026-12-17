"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import { CheckCheck, Send } from "lucide-react";
import { Button } from "@/components/ui";
import { useActionToast } from "@/components/ui/toast";
import { markNotifications, sendMessage } from "./social-actions";

export function Composer({ conversationId }: { conversationId: string }) {
  const [v, setV] = React.useState("");
  const [pending, start] = React.useTransition();
  const show = useActionToast(); const router = useRouter();
  return (
    <form className="flex gap-2 border-t border-line p-3" onSubmit={(e) => { e.preventDefault();
      start(async () => { const r = await sendMessage(conversationId, v); if (r.ok) { setV(""); router.refresh(); } else show(r); }); }}>
      <input className="input" value={v} onChange={(e) => setV(e.target.value)} placeholder="Xabar yozing…" maxLength={4000} aria-label="Xabar" />
      <Button loading={pending} disabled={!v.trim()} aria-label="Yuborish"><Send className="h-4 w-4" /></Button>
    </form>
  );
}

export function MarkAllRead({ disabled }: { disabled: boolean }) {
  const [pending, start] = React.useTransition();
  const show = useActionToast(); const router = useRouter();
  return <Button variant="secondary" size="sm" disabled={disabled} loading={pending} onClick={() => start(async () => { if (show(await markNotifications("all"))) router.refresh(); })}>
    <CheckCheck className="h-4 w-4" />Hammasini o'qilgan qilish</Button>;
}

export function MarkOneRead({ id }: { id: string }) {
  const [, start] = React.useTransition(); const router = useRouter(); const show = useActionToast();
  return <button onClick={() => start(async () => { if (show(await markNotifications([id]))) router.refresh(); })} className="text-xs font-medium text-brand-700 hover:underline">O'qildi</button>;
}
