import Link from "next/link";
import { notFound } from "next/navigation";
import { Logo } from "@/components/layout/logo";
import { PortfolioDetails, PortfolioHero } from "@/components/shared/portfolio-view";
import { ShareLinkButton } from "@/features/portfolio/editor";
import { FollowButton, StarButton } from "@/features/social/client";
import { getPublicPortfolio } from "@/lib/data/portfolio";
import { getPerson } from "@/lib/data/people";
import { getViewer } from "@/lib/session";
import { isDemoMode } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getPublicPortfolio((await params).slug);
  return { title: p ? `${p.name} — portfolio` : "Portfolio", description: p?.headline ?? undefined };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getPublicPortfolio((await params).slug);
  if (!p) notFound();
  const viewer = await getViewer();
  const other = viewer && viewer.profile.id !== p.userId && !isDemoMode() ? viewer : null;
  let starredProjects = new Set<string>();
  const person = other ? await getPerson(p.userId, other.profile.id) : null;
  if (other) {
    const ids = p.projects.map((x) => x.id).filter(Boolean) as string[];
    if (ids.length) {
      const sb = await createClient();
      const { data } = await sb.from("stars").select("target_id").eq("giver_id", other.profile.id).eq("target_type", "project").in("target_id", ids);
      starredProjects = new Set((data ?? []).map((d) => d.target_id));
    }
  }
  return (
    <div className="min-h-dvh bg-canvas">
      <header className="sticky top-0 z-30 border-b border-line bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5"><Logo href={viewer ? "/dashboard" : "/"} />
          {!viewer && <Link href="/signup" className="text-sm font-semibold text-brand-700 hover:underline">O'z portfoliongizni yarating →</Link>}</div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-5 sm:py-10">
        <PortfolioHero p={p} actions={<>
          {person && <StarButton type="user" id={p.userId} initial={!!person.hasStarred} count={person.star_count} label="Yulduz" size="md" />}
          {person && <FollowButton userId={p.userId} initial={!!person.isFollowing} size="md" />}
          <ShareLinkButton slug={p.slug} isPublic />
        </>} />
        <PortfolioDetails p={p} star={other ? (x) => <StarButton type="project" id={x.id!} initial={starredProjects.has(x.id!)} count={x.ng_stars} /> : undefined} />
        <p className="mt-10 text-center text-xs text-ink-faint">PROOFIT baholari mentorlar tomonidan ochiq mezonlar asosida berilgan va rasmiy malaka hisoblanmaydi.</p>
      </main>
    </div>
  );
}
