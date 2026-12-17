import Link from "next/link";
import { Lock, MessageSquare } from "lucide-react";
import { Avatar, Card, EmptyState, PageHeader } from "@/components/ui";
import { Composer } from "@/features/community/social-client";
import { ReportButton } from "@/features/community/report-button";
import { requireViewer } from "@/lib/session";
import { getMessages, listConversations } from "@/lib/data/social";
import { cn, timeAgo } from "@/lib/utils";

export const metadata = { title: "Xabarlar" };
export default async function Page({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  const { c } = await searchParams;
  const { profile } = await requireViewer();
  const convs = await listConversations(profile.id);
  const active = c ?? convs[0]?.id;
  const msgs = active ? await getMessages(active, profile.id) : null;
  const conv = convs.find((x) => x.id === active);
  return (
    <>
      <PageHeader title="Xabarlar" subtitle="Shaxsiy va loyiha jamoasi suhbatlari. Kim yoza olishini Sozlamalarda belgilaysiz." />
      {convs.length === 0 ? <EmptyState icon={<MessageSquare />} title="Hali suhbat yo'q" body="Loyiha jamoasiga qo'shilganingizda jamoa suhbati shu yerda paydo bo'ladi." /> : (
        <Card className="grid min-h-[560px] overflow-hidden md:grid-cols-[300px_1fr]">
          <div className={cn("border-r border-line", c && "hidden md:block")}>
            {convs.map((x) => (
              <Link key={x.id} href={`/messages?c=${x.id}`} className={cn("flex items-center gap-3 border-b border-line p-4 hover:bg-canvas", x.id === active && "bg-brand-50/60")}>
                <Avatar name={x.title} size={40} />
                <div className="min-w-0 flex-1"><div className="flex justify-between gap-2"><p className="truncate text-sm font-semibold">{x.title}</p>{x.last_at && <span className="shrink-0 text-[11px] text-ink-faint">{timeAgo(x.last_at)}</span>}</div>
                  <p className={cn("truncate text-sm", x.unread ? "font-medium text-ink" : "text-ink-muted")}>{x.last ?? "—"}</p></div>
                {x.unread && <span className="h-2 w-2 rounded-full bg-brand-600" />}
              </Link>
            ))}
          </div>
          <div className={cn("flex flex-col", !c && "hidden md:flex")}>
            {msgs ? (<>
              <div className="flex items-center justify-between border-b border-line px-5 py-3.5"><div className="flex items-center gap-3"><Link href="/messages" className="text-sm text-brand-700 md:hidden">←</Link><p className="font-semibold">{conv?.title}</p></div>
                <ReportButton targetType="message" targetId={active!} /></div>
              <div className="flex-1 space-y-3 overflow-y-auto bg-canvas/50 p-5">
                {msgs.map((m) => (
                  <div key={m.id} className={cn("flex", m.mine ? "justify-end" : "justify-start")}>
                    <div className={cn("max-w-[78%] rounded-2xl px-4 py-2.5 text-[15px]", m.mine ? "rounded-br-md bg-brand-600 text-white" : "rounded-bl-md bg-white ring-1 ring-line")}>
                      {!m.mine && <p className="mb-0.5 text-xs font-semibold text-brand-700">{m.sender_name}</p>}{m.body}
                      <p className={cn("mt-1 text-[10px]", m.mine ? "text-brand-100" : "text-ink-faint")}>{timeAgo(m.created_at)}</p></div>
                  </div>))}
              </div>
              <Composer conversationId={active!} />
            </>) : <div className="grid flex-1 place-items-center p-10 text-center text-sm text-ink-muted"><div><Lock className="mx-auto mb-2 h-6 w-6" />Suhbat topilmadi yoki unga ruxsatingiz yo'q.</div></div>}
          </div>
        </Card>
      )}
    </>
  );
}
