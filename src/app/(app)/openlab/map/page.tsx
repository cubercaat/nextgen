import { ResearchMapLoader } from "@/features/openlab/research-map-loader";
import { listDatasets, listResearch } from "@/lib/data/openlab";

export const metadata = { title: "Tadqiqot xaritasi" };
export default async function Page() {
  const [research, datasets] = await Promise.all([listResearch(), listDatasets()]);
  const datasetsByRegion: Record<string, number> = {};
  datasets.forEach((d) => { if (d.region_code) datasetsByRegion[d.region_code] = (datasetsByRegion[d.region_code] ?? 0) + 1; });
  const lite = research.map(({ id, slug, title, category, region_code, status, progress, members, is_demo }) => ({ id, slug, title, category, region_code, status, progress, members, is_demo }));
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">O'zbekiston tadqiqot xaritasi</h1>
      <p className="mb-5 mt-1 text-sm text-ink-muted">Hududni bosing — u yerdagi tadqiqotlar va ma'lumotlar ochiladi. Xarita: OpenStreetMap, viloyat markazlari koordinatalari.</p>
      <ResearchMapLoader projects={lite} datasetsByRegion={datasetsByRegion} />
    </>
  );
}
