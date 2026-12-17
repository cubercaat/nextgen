import Link from "next/link";
import { notFound } from "next/navigation";
import { Logo } from "@/components/layout/logo";
import { PortfolioDetails, PortfolioHero } from "@/components/shared/portfolio-view";
import { ShareLinkButton } from "@/features/portfolio/editor";
import { getPublicPortfolio } from "@/lib/data/portfolio";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getPublicPortfolio((await params).slug);
  return { title: p ? `${p.name} — portfolio` : "Portfolio", description: p?.headline ?? undefined };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getPublicPortfolio((await params).slug);
  if (!p) notFound();
  return (
    <div className="min-h-dvh bg-canvas">
      <header className="sticky top-0 z-30 border-b border-line bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5"><Logo />
          <Link href="/signup" className="text-sm font-semibold text-brand-700 hover:underline">O'z portfoliongizni yarating →</Link></div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-5 sm:py-10">
        <PortfolioHero p={p} actions={<ShareLinkButton slug={p.slug} isPublic />} />
        <PortfolioDetails p={p} />
        <p className="mt-10 text-center text-xs text-ink-faint">PROOFIT baholari mentorlar tomonidan ochiq mezonlar asosida berilgan va rasmiy malaka hisoblanmaydi.</p>
      </main>
    </div>
  );
}
