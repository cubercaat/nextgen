import Link from "next/link";
import { Heart, MessageCircle, ShieldCheck, Users } from "lucide-react";
import { Avatar, Badge, Card, PageHeader } from "@/components/ui";
import { DemoBadge } from "@/components/ui/badges";
import { ActionForm, FieldError } from "@/components/shared/action-form";
import { createPost } from "@/features/community/actions";
import { ReportButton } from "@/features/community/report-button";
import { listPosts } from "@/lib/data/social";
import { cn, timeAgo } from "@/lib/utils";

export const metadata = { title: "Hamjamiyat" };
const TOPICS = ["Stipendiyalar", "Dasturlash", "Dizayn", "Startaplar", "Tadqiqot", "Karyera", "Tillar"];
const KIND: Record<string, string> = { discussion: "Muhokama", question: "Savol", project: "Loyiha", event: "Tadbir", learning: "O'quv guruhi" };

export default async function Page({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const { topic } = await searchParams;
  const posts = await listPosts(topic);
  return (
    <>
      <PageHeader title="Hamjamiyat" subtitle="Savollar, o'quv guruhlari, loyiha muhokamalari va tadbirlar." />
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
            <Link href="/community" className={cn("chip shrink-0", !topic && "chip-active")}>Hammasi</Link>
            {TOPICS.map((t) => <Link key={t} href={`/community?topic=${encodeURIComponent(t)}`} className={cn("chip shrink-0", topic === t && "chip-active")}>{t}</Link>)}
          </div>
          <Card className="p-5">
            <ActionForm action={createPost} submitLabel="Joylash" className="space-y-3" resetOnSuccess>
              <input name="title" className="input" placeholder="Sarlavha — nima haqida?" /><FieldError name="title" />
              <textarea name="body" rows={3} className="textarea" placeholder="Batafsil yozing…" /><FieldError name="body" />
              <div className="grid grid-cols-2 gap-3">
                <select name="kind" className="input h-10 text-sm">{Object.entries(KIND).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
                <select name="topic" className="input h-10 text-sm" defaultValue={topic}>{TOPICS.map((t) => <option key={t}>{t}</option>)}</select>
              </div>
            </ActionForm>
          </Card>
          {posts.map((p) => (
            <Card key={p.id} className="p-5">
              <div className="flex items-center gap-2.5 text-sm"><Avatar name={p.author_name} size={32} /><span className="font-medium">{p.author_name}</span><span className="text-ink-faint">· {timeAgo(p.created_at)}</span>
                <span className="ml-auto flex gap-1.5"><Badge>{KIND[p.kind]}</Badge><Badge tone="brand">{p.topic}</Badge>{p.is_demo && <DemoBadge />}</span></div>
              <h3 className="mt-3 font-semibold">{p.title}</h3><p className="mt-1 text-[15px] text-ink-soft">{p.body}</p>
              <div className="mt-4 flex items-center gap-4 text-sm text-ink-muted">
                <span className="flex items-center gap-1.5"><Heart className="h-4 w-4" />{p.reaction_count}</span>
                <span className="flex items-center gap-1.5"><MessageCircle className="h-4 w-4" />{p.comment_count}</span>
                <span className="ml-auto"><ReportButton targetType="post" targetId={p.id} /></span>
              </div>
            </Card>
          ))}
        </div>
        <aside className="space-y-4">
          <Card className="p-5" id="guidelines">
            <p className="flex items-center gap-2 font-semibold"><ShieldCheck className="h-4 w-4 text-brand-700" />Hamjamiyat qoidalari</p>
            <ul className="mt-3 space-y-2 text-sm text-ink-soft">
              <li>• Hurmat bilan muloqot — haqorat va ta'qib taqiqlanadi.</li><li>• Telefon, manzil va hujjatlarni ommaviy joylamang.</li>
              <li>• Spam, reklama va pul so'rash taqiqlanadi.</li><li>• Firibgarlikka shubha bo'lsa — “Shikoyat qilish”.</li>
              <li>• 18 yoshgacha bo'lganlar bilan shaxsiy uchrashuv taklif qilish taqiqlanadi.</li></ul>
          </Card>
          <Card className="p-5"><p className="flex items-center gap-2 font-semibold"><Users className="h-4 w-4" />O'quv guruhlari</p>
            <p className="mt-2 text-sm text-ink-muted">“O'quv guruhi” turidagi post orqali guruh oching — a'zolar izohda qo'shiladi.</p></Card>
        </aside>
      </div>
    </>
  );
}
