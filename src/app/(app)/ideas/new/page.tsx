import { Card, PageHeader } from "@/components/ui";
import { ActionForm, FieldError } from "@/components/shared/action-form";
import { createIdea } from "@/features/ideas/actions";
import { IDEA_CATEGORIES, IDEA_CATEGORY_UZ, STAGES, TEAM_ROLES } from "@/lib/i18n/labels";

export const metadata = { title: "G'oya e'lon qilish" };
const L = ({ children }: { children: React.ReactNode }) => <span className="mb-1.5 block text-sm font-medium text-ink-soft">{children}</span>;

export default async function Page({ searchParams }: { searchParams: Promise<{ from?: string; title?: string }> }) {
  const sp = await searchParams;
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="G'oya e'lon qilish" subtitle="Aniq muammo va yechim — eng yaxshi jamoa a'zolarini jalb qiladi." />
      <Card className="p-6">
        <ActionForm action={createIdea} submitLabel="E'lon qilish" className="space-y-5" redirectTo="/ideas">
          {sp.from && <><input type="hidden" name="source_research_id" value={sp.from} />
            <p className="rounded-xl bg-brand-50 px-3.5 py-2.5 text-sm text-brand-800">Bu g'oya OPENLAB tadqiqot natijasiga bog'lanadi.</p></>}
          <label className="block"><L>Loyiha nomi</L><input name="title" className="input" defaultValue={sp.title} /><FieldError name="title" /></label>
          <label className="block"><L>Muammo</L><textarea name="problem" rows={3} className="textarea" placeholder="Kim, qayerda, qanday qiyinchilikka duch keladi?" /><FieldError name="problem" /></label>
          <label className="block"><L>Taklif etilayotgan yechim</L><textarea name="solution" rows={3} className="textarea" /><FieldError name="solution" /></label>
          <div className="grid gap-5 sm:grid-cols-3">
            <label className="block sm:col-span-1"><L>Maqsadli auditoriya</L><input name="audience" className="input" /><FieldError name="audience" /></label>
            <label className="block"><L>Kategoriya</L><select name="category" className="input">{IDEA_CATEGORIES.map((c) => <option key={c} value={c}>{IDEA_CATEGORY_UZ[c]}</option>)}</select></label>
            <label className="block"><L>Bosqich</L><select name="stage" className="input">{STAGES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}</select></label>
          </div>
          <label className="block"><L>Batafsil (ixtiyoriy)</L><textarea name="description" rows={4} className="textarea" /></label>
          <label className="block"><L>Kerakli ko'nikmalar (vergul bilan)</L><input name="required_skills" className="input" placeholder="React, Marketing, UX research" /></label>
          <fieldset><L>Jamoaga kerakli rollar</L>
            <div className="flex flex-wrap gap-2">{TEAM_ROLES.map((r) => (
              <label key={r} className="chip cursor-pointer has-[:checked]:border-brand-600 has-[:checked]:bg-brand-50 has-[:checked]:text-brand-800"><input type="checkbox" name="team_roles" value={r} className="sr-only" />{r}</label>
            ))}</div></fieldset>
        </ActionForm>
      </Card>
    </div>
  );
}
