import { notFound } from "next/navigation";
import { Logo } from "@/components/layout/logo";
import { PortfolioBody } from "@/components/shared/portfolio-view";
import { getPublicPortfolio } from "@/lib/data/portfolio";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getPublicPortfolio((await params).slug);
  return { title: p ? `${p.name} — portfolio` : "Portfolio", robots: { index: false } };
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getPublicPortfolio((await params).slug);
  if (!p) notFound();
  return (
    <div className="min-h-dvh bg-canvas">
      <header className="border-b border-line bg-white"><div className="mx-auto flex h-16 max-w-5xl items-center px-5"><Logo /></div></header>
      <main className="mx-auto max-w-5xl px-5 py-10"><PortfolioBody p={p} />
        <p className="mt-8 text-center text-xs text-ink-faint">PROOFIT baholari mentorlar tomonidan ochiq mezonlar asosida berilgan va rasmiy malaka hisoblanmaydi.</p></main>
    </div>
  );
}
