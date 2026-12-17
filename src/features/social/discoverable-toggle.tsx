"use client";
import * as React from "react";
import { useActionToast } from "@/components/ui/toast";
import { setDiscoverable } from "./actions";

export function DiscoverableToggle({ initial }: { initial: boolean }) {
  const [on, setOn] = React.useState(initial);
  const [pending, start] = React.useTransition();
  const show = useActionToast();
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl p-3 hover:bg-canvas">
      <span><span className="block text-sm font-medium">Meni “Odamlar” qidiruvida ko'rsatish</span>
        <span className="block text-xs text-ink-muted">Faqat ism, sarlavha, rasm va yulduzlar ko'rinadi. Shahar, yosh va kontaktlar hech qachon ko'rinmaydi.</span></span>
      <input type="checkbox" role="switch" checked={on} disabled={pending}
        onChange={(e) => { const v = e.target.checked; setOn(v); start(async () => { if (!show(await setDiscoverable(v))) setOn(!v); }); }}
        className="h-6 w-11 shrink-0 cursor-pointer appearance-none rounded-full bg-slate-200 transition before:block before:h-5 before:w-5 before:translate-x-0.5 before:rounded-full before:bg-white before:shadow before:transition checked:bg-brand-600 checked:before:translate-x-[22px]" />
    </label>
  );
}
