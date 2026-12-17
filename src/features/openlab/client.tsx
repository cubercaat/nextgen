"use client";
import * as React from "react";
import { Check, FolderPlus, X } from "lucide-react";
import { Button } from "@/components/ui";
import { useActionToast } from "@/components/ui/toast";
import { addResearchToPortfolio, decideResearchRequest, joinResearchChallenge } from "./actions";

export function RequestDecision({ id }: { id: string }) {
  const [done, setDone] = React.useState<null | boolean>(null);
  const [pending, start] = React.useTransition();
  const show = useActionToast();
  if (done !== null) return <span className="text-sm text-ink-muted">{done ? "Qabul qilindi" : "Rad etildi"}</span>;
  return (
    <div className="flex gap-2">
      <Button size="sm" variant="secondary" disabled={pending} onClick={() => start(async () => { if (show(await decideResearchRequest(id, false))) setDone(false); })}><X className="h-4 w-4" /></Button>
      <Button size="sm" disabled={pending} onClick={() => start(async () => { if (show(await decideResearchRequest(id, true))) setDone(true); })}><Check className="h-4 w-4" />Qabul</Button>
    </div>
  );
}

export function AddToPortfolio({ id }: { id: string }) {
  const [pending, start] = React.useTransition();
  const show = useActionToast();
  return <Button variant="secondary" size="sm" className="w-full" loading={pending} onClick={() => start(async () => { show(await addResearchToPortfolio(id)); })}><FolderPlus className="h-4 w-4" />Portfolioga qo'shish</Button>;
}

export function JoinChallenge({ id }: { id: string }) {
  const [pending, start] = React.useTransition();
  const show = useActionToast();
  return <Button size="sm" loading={pending} onClick={() => start(async () => { show(await joinResearchChallenge(id)); })}>Qatnashish</Button>;
}
