import Link from "next/link";
import { Search, Star, Users } from "lucide-react";
import { Avatar, EmptyState, PageHeader } from "@/components/ui";
import { FollowButton } from "@/features/social/client";
import { LevelBadge } from "@/features/social/widgets";
import { requireViewer } from "@/lib/session";
import { searchPeople } from "@/lib/data/people";
import { coverStyle } from "@/lib/portfolio-covers";

export const metadata = { title: "Odamlar" };
export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").slice(0, 60);
  const { profile } = await requireViewer();
  const people = await searchPeople(q, profile.id, 48);
  return (
    <>
      <PageHeader title="Odamlar" subtitle="Hamfikrlarni toping, kuzating va ishonchli odamlarga yulduz bering." actions={<Link href={`/u/${profile.id}`} className="chip h-10">Mening profilim</Link>} />
      <form className="relative mb-6 max-w-xl" action="/people">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
        <input name="q" defaultValue={q} placeholder="Ism, username yoki yo'nalish (masalan: React, kiberxavfsizlik)" className="input pl-10" />
      </form>
      {people.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {people.map((p, i) => (
            <div key={p.id} className="card card-hover overflow-hidden">
              <div className="h-16" style={coverStyle(p.cover_url)} />
              <div className="px-5 pb-5">
                <div className="-mt-8 flex items-end justify-between">
                  <Link href={`/u/${p.id}`} className="rounded-full bg-white p-1"><Avatar name={p.full_name} src={p.avatar_url} size={60} /></Link>
                  {!q && i < 3 && <span className="mb-1 text-xs font-semibold text-amber-600">#{i + 1} reytingda</span>}
                </div>
                <Link href={`/u/${p.id}`} className="mt-2 flex items-center gap-2"><span className="truncate font-semibold hover:underline">{p.full_name}</span><LevelBadge stars={p.star_count} /></Link>
                <p className="mt-0.5 line-clamp-1 text-sm text-ink-muted">{p.headline ?? "NEXTGEN a'zosi"}</p>
                <div className="mt-4 flex items-center justify-between">
                  <div className="flex gap-4 text-sm"><span className="inline-flex items-center gap-1 font-semibold text-amber-600"><Star className="h-4 w-4 fill-amber-400 text-amber-500" />{p.star_count}</span>
                    <span className="text-ink-muted"><b className="text-ink">{p.follower_count}</b> kuzatuvchi</span></div>
                  <FollowButton userId={p.id} initial={!!p.isFollowing} />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : <EmptyState icon={<Users />} title="Hech kim topilmadi" body="Boshqa so'z bilan qidiring." />}
      <p className="mt-6 text-xs text-ink-faint">Qidiruvda faqat “meni topishsin” sozlamasi yoqilgan a'zolar ko'rinadi. 18 yoshgacha bo'lganlar sukut bo'yicha ko'rinmaydi.</p>
    </>
  );
}
