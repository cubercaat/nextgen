"use client";
import * as React from "react";
import { Globe, Lock } from "lucide-react";
import { Button } from "@/components/ui";
import { useActionToast } from "@/components/ui/toast";
import { setPortfolioPublic } from "./actions";

export function PortfolioShare({ slug: s0, isPublic: p0 }: { slug: string | null; isPublic: boolean }) {
  const [slug, setSlug] = React.useState(s0 ?? "");
  const [pub, setPub] = React.useState(p0);
  const [pending, start] = React.useTransition();
  const show = useActionToast();
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-sm font-medium">{pub ? <Globe className="h-4 w-4 text-brand-600" /> : <Lock className="h-4 w-4 text-ink-faint" />}{pub ? "Ommaviy" : "Yopiq"}</div>
      <div className="flex items-center rounded-xl border border-line bg-canvas pl-3 text-sm text-ink-muted">/p/
        <input value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase())} className="h-10 flex-1 bg-transparent px-1 text-ink focus:outline-none" placeholder="ismingiz" maxLength={40} /></div>
      <Button className="w-full" variant={pub ? "secondary" : "primary"} loading={pending}
        onClick={() => start(async () => { if (show(await setPortfolioPublic(!pub, slug))) setPub(!pub); })}>{pub ? "Yopiq qilish" : "Ommaviy havola yaratish"}</Button>
      <p className="text-xs text-ink-faint">Ommaviy sahifada faqat ism, sarlavha, ko'nikmalar va loyihalar ko'rinadi. Shahar, yosh va kontaktlar hech qachon ko'rsatilmaydi.</p>
    </div>
  );
}
