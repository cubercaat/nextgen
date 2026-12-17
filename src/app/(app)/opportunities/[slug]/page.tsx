import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Building2, CalendarClock, CheckCircle2, FileText, Globe, Languages, MapPin, ShieldAlert, Wallet } from "lucide-react";
import { Badge, Card, buttonClass } from "@/components/ui";
import { DeadlineBadge, SponsoredBadge, VerificationBadge } from "@/components/ui/badges";
import { BookmarkButton } from "@/features/opportunities/opportunity-card";
import { TrackerPanel } from "@/features/opportunities/tracker";
import { ReportButton } from "@/features/community/report-button";
import { requireViewer } from "@/lib/session";
import { getOpportunity, getUserOpportunityState, scoreOpportunity } from "@/lib/data/opportunities";
import { oppTypeLabel } from "@/lib/i18n/labels";
import { daysUntil, formatDate, safeUrl } from "@/lib/utils";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const o = await getOpportunity((await params).slug);
  return { title: o?.title ?? "Imkoniyat" };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const { profile } = await requireViewer();
  const o = await getOpportunity(slug);
  if (!o) notFound();
  const state = await getUserOpportunityState(profile.id);
  const tracked = state.tracked.find((t) => t.opportunity_id === o.id);
  const { score, reasons } = scoreOpportunity(o, profile);
  const expired = (daysUntil(o.deadline) ?? 1) < 0;
  const url = safeUrl(o.official_url);

  const List = ({ title, items, icon }: { title: string; items: string[]; icon: React.ReactNode }) => items.length ? (
    <section><h2 className="mb-3 flex items-center gap-2 text-base font-semibold">{icon}{title}</h2>
      <ul className="space-y-2">{items.map((x) => <li key={x} className="flex gap-2.5 text-[15px] text-ink-soft"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />{x}</li>)}</ul></section>
  ) : null;

  return (
    <div>
      <Link href="/opportunities" className="mb-5 inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink"><ArrowLeft className="h-4 w-4" />Imkoniyatlar</Link>
      {o.verification === "demo" && (
        <div className="mb-5 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" /><p><b>Namunaviy e'lon.</b> Ushbu imkoniyat va tashkilot ishlab chiqish uchun o'ylab topilgan — haqiqiy emas, ariza topshirib bo'lmaydi.</p></div>
      )}
      {expired && <div className="mb-5 rounded-2xl border border-line bg-slate-50 p-4 text-sm text-ink-muted"><b>Muddati o'tgan.</b> Bu imkoniyatga ariza qabul qilinmaydi.</div>}

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-6">
          <Card className="overflow-hidden">
            <div className="h-28 bg-gradient-to-br from-brand-100 via-brand-50 to-white" />
            <div className="px-6 pb-6">
              <div className="-mt-8 mb-4 flex items-end justify-between">
                <span className="grid h-16 w-16 place-items-center rounded-2xl bg-white text-2xl font-bold text-brand-700 shadow-lift ring-1 ring-line">{o.organization_name.charAt(0)}</span>
                <BookmarkButton id={o.id} initial={state.bookmarks.has(o.id)} className="h-10 w-10" />
              </div>
              <div className="flex flex-wrap gap-1.5"><Badge>{oppTypeLabel(o.type)}</Badge><VerificationBadge v={o.verification} at={o.last_verified_at} />{o.is_sponsored && <SponsoredBadge />}<DeadlineBadge date={o.deadline} /></div>
              <h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-[28px]">{o.title}</h1>
              <p className="mt-2 flex items-center gap-1.5 text-ink-muted"><Building2 className="h-4 w-4" />{o.organization_name}</p>
              <div className="mt-5 grid gap-3 border-t border-line pt-5 text-sm sm:grid-cols-3">
                <div className="flex items-center gap-2"><CalendarClock className="h-4 w-4 text-ink-faint" /><span><span className="text-ink-muted">Muddat:</span> {formatDate(o.deadline)}</span></div>
                <div className="flex items-center gap-2">{o.is_online ? <Globe className="h-4 w-4 text-ink-faint" /> : <MapPin className="h-4 w-4 text-ink-faint" />}{o.is_online ? "Onlayn" : [o.city, o.country].filter(Boolean).join(", ") || "—"}</div>
                <div className="flex items-center gap-2"><FileText className="h-4 w-4 text-ink-faint" />E'lon: {formatDate(o.published_at)}</div>
              </div>
            </div>
          </Card>
          <Card className="space-y-8 p-6">
            <section><h2 className="mb-2 text-base font-semibold">Tavsif</h2><p className="whitespace-pre-line text-[15px] leading-relaxed text-ink-soft">{o.description}</p></section>
            <List title="Talablar" items={o.requirements} icon={null} />
            <List title="Kim topshira oladi" items={o.eligibility} icon={null} />
            <List title="Kerakli hujjatlar" items={o.required_documents} icon={null} />
            {o.language_requirements && <section><h2 className="mb-2 flex items-center gap-2 text-base font-semibold"><Languages className="h-4 w-4" />Til talablari</h2><p className="text-[15px] text-ink-soft">{o.language_requirements}</p></section>}
            <section><h2 className="mb-2 flex items-center gap-2 text-base font-semibold"><Wallet className="h-4 w-4" />Moliyalashtirish</h2>
              <p className="text-[15px] text-ink-soft">{o.verification === "verified" && o.funding_info ? o.funding_info : "Moliyalashtirish ma'lumoti faqat tasdiqlangan manbadan olinganda ko'rsatiladi. Rasmiy sahifani tekshiring."}</p></section>
            {o.how_to_apply && <section><h2 className="mb-2 text-base font-semibold">Qanday topshiriladi</h2><p className="text-[15px] text-ink-soft">{o.how_to_apply}</p></section>}
          </Card>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <Card className="p-5">
            {url && !expired ? (
              <a href={url} target="_blank" rel="noopener noreferrer nofollow" className={buttonClass("primary", "md", "w-full")}>Rasmiy saytda topshirish<ArrowUpRight className="h-4 w-4" /></a>
            ) : <button disabled className={buttonClass("primary", "md", "w-full")}>{expired ? "Muddati o'tgan" : "Rasmiy havola mavjud emas"}</button>}
            {url && <p className="mt-2 truncate text-center text-xs text-ink-faint">Manba: {new URL(url).hostname}</p>}
            {o.last_verified_at && <p className="mt-1 text-center text-xs text-ink-faint">Oxirgi tekshiruv: {formatDate(o.last_verified_at)}</p>}
          </Card>
          <Card className="p-5">
            <p className="text-sm font-semibold">Sizga mosligi</p>
            <div className="mt-2 flex items-baseline gap-2"><span className="text-3xl font-semibold text-brand-700">{score}</span><span className="text-sm text-ink-muted">/ 100</span></div>
            <ul className="mt-2 space-y-1">{reasons.length ? reasons.map((r) => <li key={r} className="text-sm text-ink-muted">• {r}</li>) : <li className="text-sm text-ink-muted">Profilingizga ko'nikma qo'shing — moslik aniqroq hisoblanadi.</li>}</ul>
          </Card>
          <Card className="p-5"><p className="mb-3 text-sm font-semibold">Ariza kuzatuvi</p><TrackerPanel id={o.id} initial={tracked?.status ?? null} initialNotes={tracked?.notes ?? null} /></Card>
          <div className="flex justify-center"><ReportButton targetType="opportunity" targetId={o.id} /></div>
        </aside>
      </div>
    </div>
  );
}
