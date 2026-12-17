import { CalendarClock, Users } from "lucide-react";
import { Badge, Card, EmptyState } from "@/components/ui";
import { DemoBadge } from "@/components/ui/badges";
import { JoinChallenge } from "@/features/openlab/client";
import { listResearchChallenges } from "@/lib/data/openlab";
import { researchCategoryLabel } from "@/lib/i18n/labels";
import { formatDate } from "@/lib/utils";

export const metadata = { title: "Tadqiqot tanlovlari" };
export default async function Page() {
  const items = await listResearchChallenges();
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Tadqiqot tanlovlari</h1>
      <p className="mb-6 mt-1 text-sm text-ink-muted">Universitetlar va tashkilotlar e'lon qilgan tadqiqot vazifalari. Yakka yoki jamoa bo'lib qatnashing. Tashkilotlar Hamkorlar portali orqali tanlov e'lon qiladi.</p>
      {items.length ? <div className="grid gap-4 lg:grid-cols-2">{items.map((c) => (
        <Card key={c.id} className="flex flex-col p-6">
          <div className="flex flex-wrap gap-1.5"><Badge>{researchCategoryLabel(c.category)}</Badge>{c.is_demo && <DemoBadge />}</div>
          <h3 className="mt-3 text-lg font-semibold">{c.title}</h3><p className="text-sm text-ink-muted">{c.org_name ?? "Hamjamiyat tanlovi"}</p>
          <p className="mt-3 text-[15px] text-ink-soft">{c.brief}</p>
          <ul className="mt-4 space-y-1 text-sm">{c.deliverables.map((d) => <li key={d}>• {d}</li>)}</ul>
          <div className="mt-auto flex items-center justify-between gap-3 pt-5">
            <div className="flex gap-4 text-xs text-ink-muted"><span className="flex items-center gap-1"><CalendarClock className="h-3.5 w-3.5" />{formatDate(c.deadline)}</span>
              <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" />{c.team_allowed ? `Jamoa ${c.max_team_size} kishigacha` : "Yakka"}</span></div>
            <JoinChallenge id={c.id} />
          </div>
        </Card>))}</div> : <EmptyState title="Hozircha tanlov yo'q" />}
    </>
  );
}
