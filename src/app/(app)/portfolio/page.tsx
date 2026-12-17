import Link from "next/link";
import { Eye, Lock } from "lucide-react";
import { Card } from "@/components/ui";
import { PortfolioDetails, PortfolioHero } from "@/components/shared/portfolio-view";
import { AddProject, AvatarButton, CoverButton, GithubImport, ProfileForm, ProjectManage, ShareLinkButton } from "@/features/portfolio/editor";
import { PortfolioShare } from "@/features/proofit/portfolio-share";
import { requireViewer } from "@/lib/session";
import { getMyPortfolio } from "@/lib/data/portfolio";
import { fetchGithubUser } from "@/lib/github";

export const metadata = { title: "Portfoliom" };

export default async function Page() {
  const { profile, demo } = await requireViewer();
  const p = await getMyPortfolio(profile.id);
  const gh = p.github_username ? await fetchGithubUser(p.github_username).catch(() => null) : null;
  return (
    <div className="space-y-6">
      <PortfolioHero p={p}
        coverAction={<CoverButton userId={p.userId} current={p.cover_url} demo={demo} />}
        avatarAction={<AvatarButton userId={p.userId} githubAvatar={gh?.avatar_url ?? null} demo={demo} />}
        actions={<>
          <ShareLinkButton slug={p.slug} isPublic={p.is_public} />
          {p.is_public && p.slug
            ? <Link href={`/p/${p.slug}`} target="_blank" className="inline-flex h-9 items-center gap-2 rounded-xl bg-ink px-3.5 text-sm font-medium text-white hover:bg-ink/85"><Eye className="h-4 w-4" />Ommaviy ko'rinish</Link>
            : <span className="inline-flex h-9 items-center gap-2 rounded-xl border border-line px-3.5 text-sm text-ink-muted"><Lock className="h-4 w-4" />Yopiq</span>}
        </>} />

      <PortfolioDetails p={p} manage={(x) => <ProjectManage x={x} />}
        projectsSlot={<div className="flex flex-wrap gap-2"><GithubImport connected={!!p.github_username} /><AddProject userId={p.userId} demo={demo} /></div>} />

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Card className="p-6"><h2 className="font-semibold">Profil va havolalar</h2>
          <p className="mb-5 mt-1 text-sm text-ink-muted">GitHub username kiritsangiz, repozitoriylaringizni bir bosishda portfolioga qo'shasiz.</p>
          <ProfileForm p={p} /></Card>
        <Card className="h-fit p-6"><h2 className="mb-4 font-semibold">Ulashish</h2><PortfolioShare slug={p.slug} isPublic={p.is_public} /></Card>
      </div>
    </div>
  );
}
