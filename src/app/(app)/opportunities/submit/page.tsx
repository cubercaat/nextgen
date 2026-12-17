import { Info } from "lucide-react";
import { Card, PageHeader } from "@/components/ui";
import { ActionForm, FieldError } from "@/components/shared/action-form";
import { submitOpportunity } from "@/features/opportunities/actions";
import { OPP_TYPES } from "@/lib/i18n/labels";

export const metadata = { title: "Imkoniyat yuborish" };
const L = ({ children }: { children: React.ReactNode }) => <span className="mb-1.5 block text-sm font-medium text-ink-soft">{children}</span>;

export default function Page() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Imkoniyat yuborish" subtitle="Hamjamiyat bilan foydali imkoniyat ulashing. Moderatorlar rasmiy manbani tekshirgandan keyin e'lon qilinadi." />
      <div className="mb-5 flex gap-3 rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-800"><Info className="h-5 w-5 shrink-0" />
        Faqat rasmiy manbasi bor (https havola) imkoniyatlarni yuboring. Yuborilgan e'lon tekshiruvgacha “Tasdiqlanmagan” deb belgilanadi.</div>
      <Card className="p-6">
        <ActionForm action={submitOpportunity} submitLabel="Tekshiruvga yuborish" className="space-y-5" redirectTo="/opportunities">
          <label className="block"><L>Sarlavha</L><input name="title" className="input" required /><FieldError name="title" /></label>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block"><L>Turi</L><select name="type" className="input">{OPP_TYPES.map((t) => <option key={t.type} value={t.type}>{t.label}</option>)}</select></label>
            <label className="block"><L>Tashkilot</L><input name="organization_name" className="input" /><FieldError name="organization_name" /></label>
          </div>
          <label className="block"><L>Qisqa tavsif (320 belgigacha)</L><input name="summary" className="input" maxLength={320} /><FieldError name="summary" /></label>
          <label className="block"><L>To'liq tavsif</L><textarea name="description" rows={6} className="textarea" /><FieldError name="description" /></label>
          <label className="block"><L>Rasmiy havola</L><input name="official_url" type="url" placeholder="https://" className="input" /><FieldError name="official_url" /></label>
          <div className="grid gap-5 sm:grid-cols-3">
            <label className="block"><L>Muddat</L><input name="deadline" type="date" className="input" /></label>
            <label className="block"><L>Shahar</L><input name="city" className="input" /></label>
            <label className="flex items-center gap-2.5 pt-7 text-sm"><input type="checkbox" name="is_online" className="h-4 w-4 accent-brand-600" />Onlayn</label>
          </div>
        </ActionForm>
      </Card>
    </div>
  );
}
