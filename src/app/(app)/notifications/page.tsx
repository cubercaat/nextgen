import Link from "next/link";
import { Bell, CalendarClock, MessageSquare, Sparkles, Trophy, Users, Map, Megaphone } from "lucide-react";
import { Card, EmptyState, PageHeader } from "@/components/ui";
import { MarkAllRead, MarkOneRead } from "@/features/community/social-client";
import { requireViewer } from "@/lib/session";
import { listNotifications } from "@/lib/data/modules";
import { cn, timeAgo } from "@/lib/utils";

export const metadata = { title: "Bildirishnomalar" };
const ICON: Record<string, React.ElementType> = { deadline: CalendarClock, opportunity_match: Sparkles, team_application: Users, project_invite: Users,
  challenge_evaluated: Trophy, message: MessageSquare, roadmap_milestone: Map, community: Megaphone, system: Bell };

export default async function Page() {
  const { profile } = await requireViewer();
  const items = await listNotifications(profile.id);
  const unread = items.filter((n) => !n.read_at).length;
  return (
    <>
      <PageHeader title="Bildirishnomalar" subtitle={`${unread} ta o'qilmagan`} actions={<><MarkAllRead disabled={!unread} /><Link href="/settings#notifications" className="chip h-9">Sozlamalar</Link></>} />
      {items.length ? (
        <Card className="divide-y divide-line">
          {items.map((n) => { const I = ICON[n.type] ?? Bell; return (
            <div key={n.id} className={cn("flex items-start gap-4 p-4 sm:p-5", !n.read_at && "bg-brand-50/40")}>
              <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-xl", n.read_at ? "bg-canvas text-ink-faint" : "bg-brand-100 text-brand-700")}><I className="h-[18px] w-[18px]" /></span>
              <div className="min-w-0 flex-1">{n.link ? <Link href={n.link} className="font-medium hover:text-brand-700">{n.title}</Link> : <p className="font-medium">{n.title}</p>}
                {n.body && <p className="text-sm text-ink-muted">{n.body}</p>}<p className="mt-1 text-xs text-ink-faint">{timeAgo(n.created_at)}</p></div>
              {!n.read_at && <MarkOneRead id={n.id} />}
            </div>); })}
        </Card>
      ) : <EmptyState icon={<Bell />} title="Bildirishnoma yo'q" />}
    </>
  );
}
