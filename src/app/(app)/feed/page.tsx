import Link from "next/link";
import { ArrowLeft, Newspaper, ShieldCheck, Star, Trophy, Users } from "lucide-react";
import { Avatar, Card, CardHeader, EmptyState, PageHeader } from "@/components/ui";
import { PostCard, PostComposer } from "@/features/social/client";
import { NewsList, PersonRow } from "@/features/social/widgets";
import { requireViewer } from "@/lib/session";
import { listFeed, searchPeople, suggestPeople } from "@/lib/data/people";
import { getNews } from "@/lib/news";
import { cn } from "@/lib/utils";

export const metadata = { title: "Lenta" };

export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string; post?: string }> }) {
  const { tab, post } = await searchParams;
  const { profile } = await requireViewer();
  const mode = tab === "all" ? "all" : "following";
  const [posts, suggest, top, news] = await Promise.all([
    listFeed(post ? { postId: post } : { mode }, profile.id),
    suggestPeople(profile.id, 4),
    searchPeople("", profile.id, 5),
    getNews("ai", 5),
  ]);
  return (
    <>
      <PageHeader title="Lenta" subtitle="Kuzatayotgan odamlaringizning yutuqlari, topilmalari va savollari." />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          {post ? <Link href="/feed" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink"><ArrowLeft className="h-4 w-4" />Lentaga qaytish</Link> : <>
            <PostComposer name={profile.full_name} avatar={profile.avatar_url} />
            <div className="inline-flex rounded-xl bg-white p-1 ring-1 ring-line">
              {[["following", "Kuzatayotganlarim"], ["all", "Hammasi"]].map(([k, l]) => (
                <Link key={k} href={k === "all" ? "/feed?tab=all" : "/feed"} className={cn("rounded-lg px-4 py-1.5 text-sm font-medium", mode === k ? "bg-ink text-white" : "text-ink-muted hover:text-ink")}>{l}</Link>
              ))}
            </div>
          </>}
          {posts.length ? posts.map((p) => <PostCard key={p.id} p={p} defaultOpen={!!post} />)
            : <EmptyState icon={<Users />} title={mode === "following" ? "Lenta hozircha bo'sh" : "Hali post yo'q"}
                body={mode === "following" ? "Qiziq odamlarni kuzating — ularning postlari shu yerda chiqadi. Yoki birinchi postni o'zingiz yozing." : "Birinchi bo'lib yozing!"}
                action={<Link href="/people" className="text-sm font-semibold text-brand-700">Odamlarni topish →</Link>} />}
        </div>
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <Card>
            <CardHeader icon={<Newspaper className="h-[18px] w-[18px]" />} title="AI va texnologiya" action={<Link href="/news" className="text-sm font-semibold text-brand-700">Barchasi</Link>} />
            <div className="p-5 pt-4"><NewsList items={news} compact /></div>
          </Card>
          {suggest.length > 0 && (
            <Card><CardHeader icon={<Users className="h-[18px] w-[18px]" />} title="Kimni kuzatish" />
              <div className="space-y-4 p-5 pt-4">{suggest.map((p) => <PersonRow key={p.id} p={p} />)}</div></Card>
          )}
          {top.length > 0 && (
            <Card><CardHeader icon={<Trophy className="h-[18px] w-[18px]" />} title="Eng ko'p yulduz" action={<Link href="/people" className="text-sm font-semibold text-brand-700">Reyting</Link>} />
              <ol className="space-y-3 p-5 pt-4">{top.map((p, i) => (
                <li key={p.id}><Link href={`/u/${p.id}`} className="flex items-center gap-3">
                  <span className="w-4 text-sm font-semibold text-ink-faint">{i + 1}</span><Avatar name={p.full_name} src={p.avatar_url} size={32} />
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">{p.full_name}</span>
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-amber-600"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />{p.star_count}</span>
                </Link></li>))}</ol></Card>
          )}
          <Card className="p-5"><p className="flex items-center gap-2 font-semibold"><Star className="h-4 w-4 fill-amber-400 text-amber-500" />Yulduz nima?</p>
            <p className="mt-2 text-sm text-ink-muted">Yulduz — bepul “rahmat”. Foydali post, kuchli loyiha yoki ishonchli odamga bosing. Har kim har narsaga faqat bitta yulduz beradi, o'ziga bera olmaydi. Yangi hisob 24 soatdan keyin yulduz bera oladi, kuniga ko'pi bilan 30 ta. Yulduzlar ko'paygani sari darajangiz oshadi: Yangi → Faol → Ishonchli → Tajribali → Ekspert.</p></Card>
          <Card className="p-5"><p className="flex items-center gap-2 font-semibold"><ShieldCheck className="h-4 w-4 text-brand-700" />Lenta qoidalari</p>
            <ul className="mt-3 space-y-2 text-sm text-ink-soft">
              <li>• Hurmat bilan muloqot: haqorat va ta'qib taqiqlanadi.</li>
              <li>• Telefon, manzil va hujjatlarni ommaga joylamang.</li>
              <li>• Tuzatilmagan zaiflik, real IP, parol va tokenlarni oshkor qilmang.</li>
              <li>• Spam, reklama va pul so'rash taqiqlanadi.</li>
              <li>• 18 yoshgacha bo'lganlarga shaxsiy uchrashuv taklif qilish taqiqlanadi.</li>
              <li>• Qoidabuzarlik ko'rsangiz, postdagi “Shikoyat” tugmasini bosing.</li>
            </ul></Card>
        </aside>
      </div>
    </>
  );
}
