import { Card } from "@/components/ui";
import { ActionForm, FieldError } from "@/components/shared/action-form";
import { createPublication } from "@/features/openlab/actions";
import { requireViewer } from "@/lib/session";
import { listResearch } from "@/lib/data/openlab";

export const metadata = { title: "Nashr qilish" };
const L = ({ children }: { children: React.ReactNode }) => <span className="mb-1.5 block text-sm font-medium text-ink-soft">{children}</span>;
export default async function Page({ searchParams }: { searchParams: Promise<{ project?: string }> }) {
  const { project } = await searchParams;
  const { profile } = await requireViewer();
  const mine = (await listResearch()).filter((r) => r.members.some((m) => m.user_id === profile.id));
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-semibold tracking-tight">Natijani nashr qilish</h1>
      <p className="mb-6 mt-1 text-sm text-ink-muted">Nashr “Ko'rilmagan” belgisi bilan chiqadi. Mentor ko'rigini so'rasangiz, tasdiqlangan mentor ko'rib chiqadi.</p>
      <Card className="p-6">
        <ActionForm action={createPublication} submitLabel="Nashr qilish" className="space-y-5" redirectTo="/openlab/publications">
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block"><L>Turi</L><select name="kind" className="input"><option value="report">Tadqiqot hisoboti</option><option value="poster">Ilmiy poster</option><option value="data_analysis">Ma'lumot tahlili</option><option value="documentation">Loyiha hujjati</option><option value="summary">Qisqa xulosa</option></select></label>
            <label className="block"><L>Bog'liq loyiha</L><select name="project_id" className="input" defaultValue={project ?? ""}><option value="">—</option>{mine.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}</select></label>
          </div>
          <label className="block"><L>Sarlavha</L><input name="title" className="input" /><FieldError name="title" /></label>
          <label className="block"><L>Annotatsiya</L><textarea name="abstract" rows={4} className="textarea" /><FieldError name="abstract" /></label>
          <label className="block"><L>Kalit so'zlar (vergul bilan)</L><input name="keywords" className="input" /></label>
          <label className="block"><L>Metodologiya</L><textarea name="methodology" rows={4} className="textarea" /><FieldError name="methodology" /></label>
          <label className="block"><L>Natijalar</L><textarea name="results" rows={6} className="textarea" /><FieldError name="results" /></label>
          <label className="block"><L>Adabiyotlar (har qatorda bittadan)</L><textarea name="references_list" rows={4} className="textarea text-sm" /></label>
          <div className="space-y-3 rounded-2xl bg-canvas p-4 text-sm">
            <label className="flex items-start gap-3"><input type="checkbox" name="request_review" className="mt-0.5 h-4 w-4 accent-brand-600" />Mentor ko'rigini so'rash</label>
            <label className="flex items-start gap-3"><input type="checkbox" name="no_private_data" className="mt-0.5 h-4 w-4 accent-brand-600" />Nashrda ruxsatsiz shaxsiy ma'lumot yo'q; manbalar ko'rsatilgan.</label><FieldError name="no_private_data" />
          </div>
        </ActionForm>
      </Card>
    </div>
  );
}
