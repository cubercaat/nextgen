import { VizLab } from "@/features/openlab/viz-lab";
import { getDataset } from "@/lib/data/openlab";

export const metadata = { title: "Vizualizatsiya laboratoriyasi" };
export default async function Page({ searchParams }: { searchParams: Promise<{ dataset?: string }> }) {
  const { dataset } = await searchParams;
  const d = dataset ? await getDataset(dataset) : null;
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Ma'lumotlarni vizuallashtirish laboratoriyasi</h1>
      <p className="mb-5 mt-1 text-sm text-ink-muted">CSV yuklang — tekshiramiz, statistik xulosa chiqaramiz va grafik quramiz. Ma'lumot brauzeringizda qayta ishlanadi, serverga yuborilmaydi.</p>
      <VizLab initialCsv={d?.sample_csv} sourceLabel={d ? `${d.source_name} — ${d.title} (${d.license})` : undefined} />
    </>
  );
}
