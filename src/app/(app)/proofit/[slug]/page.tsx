import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Clock, ListChecks, Scale, Target } from "lucide-react";
import { Badge, Card } from "@/components/ui";
import { DemoBadge } from "@/components/ui/badges";
import { ActionForm, FieldError } from "@/components/shared/action-form";
import { submitChallenge } from "@/features/proofit/actions";
import { requireViewer } from "@/lib/session";
import { getChallenge, mySubmissions } from "@/lib/data/modules";
import { LEVEL_LABEL } from "@/lib/i18n/labels";
import { safeUrl } from "@/lib/utils";

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { profile } = await requireViewer();
  const c = await getChallenge(slug);
  if (!c) notFound();
  const sub = (await mySubmissions(profile.id)).find((s) => s.challenge_id === c.id);
  const locked = sub && (sub.status === "evaluated" || sub.status === "under_review");

  return (
    <div>
      <Link href="/proofit" className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink"><ArrowLeft className="h-4 w-4" />PROOFIT</Link>
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <Card className="p-6 sm:p-8">
            <div className="flex flex-wrap gap-1.5"><Badge tone="brand">{LEVEL_LABEL[c.difficulty]}</Badge><Badge>{c.skill_category}</Badge>{c.is_demo && <DemoBadge />}</div>
            <h1 className="mt-4 text-2xl font-semibold tracking-tight sm:text-[28px]">{c.title}</h1>
            <p className="mt-3 text-[15px] leading-relaxed text-ink-soft">{c.description}</p>
            <div className="mt-5 flex flex-wrap gap-4 border-t border-line pt-5 text-sm text-ink-muted">
              <span className="flex items-center gap-1.5"><Clock className="h-4 w-4" />~{c.estimated_hours} soat</span>
              <span className="flex items-center gap-1.5"><Target className="h-4 w-4" />{c.expected_result}</span>
            </div>
          </Card>
          <Card className="p-6 sm:p-8">
            <h2 className="flex items-center gap-2 font-semibold"><ListChecks className="h-5 w-5 text-brand-700" />Ko'rsatmalar</h2>
            <ol className="mt-4 space-y-3">{c.instructions.map((x, i) => (
              <li key={x} className="flex gap-3 text-[15px]"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-50 text-xs font-semibold text-brand-700">{i + 1}</span>{x}</li>))}</ol>
            {c.resources.length > 0 && <div className="mt-6 border-t border-line pt-5"><p className="text-sm font-semibold">Resurslar</p>
              {c.resources.map((r) => safeUrl(r.url) && <a key={r.url} href={safeUrl(r.url)!} target="_blank" rel="noopener noreferrer" className="mt-2 flex items-center gap-1.5 text-sm text-brand-700 hover:underline">{r.label}<ArrowUpRight className="h-3.5 w-3.5" /></a>)}</div>}
          </Card>
          <Card className="p-6 sm:p-8">
            <h2 className="flex items-center gap-2 font-semibold"><Scale className="h-5 w-5 text-brand-700" />Baholash mezonlari</h2>
            <p className="mt-1 text-sm text-ink-muted">Har bir mezon 0–5 ball bilan baholanadi va og'irligiga ko'ra 100 ballik umumiy bahoga aylanadi.</p>
            <div className="mt-4 space-y-3">
              {c.evaluation_criteria.map((k) => (
                <div key={k.key} className="flex items-center gap-4 rounded-xl bg-canvas p-3.5">
                  <span className="w-12 shrink-0 text-center text-lg font-semibold text-brand-700">{k.weight}%</span>
                  <div><p className="text-sm font-medium">{k.label}</p>{k.description && <p className="text-xs text-ink-muted">{k.description}</p>}</div>
                </div>
              ))}
            </div>
          </Card>
        </div>
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <Card className="p-6">
            <h2 className="font-semibold">{sub ? "Sizning ishingiz" : "Ishni yuborish"}</h2>
            {locked ? (
              <div className="mt-4 rounded-xl bg-canvas p-4 text-sm">
                {sub!.status === "evaluated" ? <><p className="text-3xl font-semibold text-brand-700">{sub!.total_score}<span className="text-base text-ink-faint">/100</span></p><p className="mt-1 text-ink-muted">Mentor tomonidan baholangan</p>
                  <Link href="/proofit?tab=mine" className="mt-3 inline-block font-medium text-brand-700">Batafsil baho →</Link></> : <p>Ishingiz ko'rib chiqilmoqda. Natija chiqqach bildirishnoma olasiz.</p>}
              </div>
            ) : (
              <ActionForm action={submitChallenge} submitLabel={sub ? "Qayta yuborish" : "Yuborish"} className="mt-4 space-y-4">
                <input type="hidden" name="challenge_id" value={c.id} />
                <label className="block"><span className="mb-1.5 block text-sm font-medium text-ink-soft">Nima qildingiz?</span>
                  <textarea name="explanation" rows={5} className="textarea text-sm" defaultValue={sub?.explanation} placeholder="Yondashuv, qiyinchiliklar va natija" /><FieldError name="explanation" /></label>
                <div className="space-y-2"><span className="block text-sm font-medium text-ink-soft">Havolalar</span>
                  <input name="link_github" className="input h-10 text-sm" placeholder="GitHub repozitoriy (https://)" />
                  <input name="link_project" className="input h-10 text-sm" placeholder="Jonli loyiha (https://)" />
                  <input name="link_document" className="input h-10 text-sm" placeholder="Hujjat yoki Figma (https://)" /><FieldError name="links" /></div>
                <label className="block"><span className="mb-1.5 block text-sm font-medium text-ink-soft">Fayl (ixtiyoriy)</span>
                  <input name="file" type="file" accept="application/pdf,image/png,image/jpeg,image/webp" className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-brand-700" />
                  <span className="mt-1 block text-xs text-ink-faint">PDF yoki rasm, 10 MB gacha</span></label>
              </ActionForm>
            )}
          </Card>
        </aside>
      </div>
    </div>
  );
}
