import { Card, LinkButton, PageHeader } from "@/components/ui";
import { PortfolioBody } from "@/components/shared/portfolio-view";
import { PortfolioShare } from "@/features/proofit/portfolio-share";
import { requireViewer } from "@/lib/session";
import { getMyPortfolio } from "@/lib/data/portfolio";

export const metadata = { title: "Portfoliom" };
export default async function Page() {
  const { profile } = await requireViewer();
  const p = await getMyPortfolio(profile.id);
  return (
    <>
      <PageHeader title="Portfoliom" subtitle="PROOFIT baholari, OPENLAB tadqiqotlari va loyihalaringizdan avtomatik yig'iladi."
        actions={<LinkButton href="/settings" variant="secondary">Profilni tahrirlash</LinkButton>} />
      <div className="grid gap-6 xl:grid-cols-[1fr_300px]">
        <PortfolioBody p={p} />
        <Card className="h-fit p-5"><p className="mb-3 font-semibold">Ulashish</p><PortfolioShare slug={p.slug} isPublic={p.is_public} /></Card>
      </div>
    </>
  );
}
