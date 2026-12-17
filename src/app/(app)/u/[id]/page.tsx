import Link from "next/link";
import { notFound } from "next/navigation";
import { FolderKanban, Pencil, Star } from "lucide-react";
import { Avatar, EmptyState, LinkButton } from "@/components/ui";
import { FollowButton, PostCard, StarButton } from "@/features/social/client";
import { LevelBadge } from "@/features/social/widgets";
import { requireViewer } from "@/lib/session";
import { getPerson, levelOf, listFeed } from "@/lib/data/people";
import { coverStyle } from "@/lib/portfolio-covers";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { profile } = await requireViewer();
  const p = await getPerson(id, profile.id);
  if (!p) notFound();
  const me = p.id === profile.id;
  const posts = await listFeed({ authorId: p.id }, profile.id);
  const next = [5, 20, 50, 150].find((n) => n > p.star_count);
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <section className="overflow-hidden rounded-[28px] border border-line bg-white shadow-card">
        <div className="h-36 sm:h-48" style={coverStyle(p.cover_url)} />
        <div className="px-5 pb-6 sm:px-8">
          <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="w-fit rounded-full bg-white p-1.5 shadow-lift"><Avatar name={p.full_name} src={p.avatar_url} size={96} /></div>
            <div className="flex flex-wrap gap-2">
              {me ? <LinkButton href="/portfolio" variant="secondary" size="sm"><Pencil className="h-4 w-4" />Profilni tahrirlash</LinkButton> : <>
                <StarButton type="user" id={p.id} initial={!!p.hasStarred} count={p.star_count} label="Yulduz" size="md" />
                <FollowButton userId={p.id} initial={!!p.isFollowing} size="md" /></>}
              {p.portfolioSlug && <LinkButton href={`/p/${p.portfolioSlug}`} variant="secondary" size="sm" className="h-10"><FolderKanban className="h-4 w-4" />Portfolio</LinkButton>}
            </div>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2"><h1 className="text-2xl font-semibold tracking-tight sm:text-[28px]">{p.full_name}</h1><LevelBadge stars={p.star_count} /></div>
          {p.username && <p className="text-sm text-ink-faint">@{p.username}</p>}
          {p.headline && <p className="mt-1 text-ink-muted">{p.headline}</p>}
          <div className="mt-5 flex flex-wrap gap-6 text-sm">
            <span className="inline-flex items-center gap-1.5"><Star className="h-4 w-4 fill-amber-400 text-amber-500" /><b className="text-base">{p.star_count}</b> yulduz</span>
            <span><b className="text-base">{p.follower_count}</b> <span className="text-ink-muted">kuzatuvchi</span></span>
            <span><b className="text-base">{p.following_count}</b> <span className="text-ink-muted">kuzatadi</span></span>
          </div>
          {me && next && <p className="mt-3 text-xs text-ink-muted">Keyingi daraja ({levelOf(next).name}) uchun yana {next - p.star_count} ta yulduz kerak.</p>}
        </div>
      </section>
      <div>
        <h2 className="mb-3 text-lg font-semibold">Postlar</h2>
        <div className="space-y-4">{posts.length ? posts.map((x) => <PostCard key={x.id} p={x} />)
          : <EmptyState title={me ? "Hali post yozmagansiz" : "Hali post yo'q"} body={me ? "Bugungi ishingiz, topilmangiz yoki savolingizni lentaga yozing." : undefined}
              action={me ? <Link href="/feed" className="text-sm font-semibold text-brand-700">Lentaga o'tish →</Link> : undefined} />}</div>
      </div>
    </div>
  );
}
