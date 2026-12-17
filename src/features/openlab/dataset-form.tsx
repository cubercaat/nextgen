"use client";
import * as React from "react";
import { ActionForm, FieldError } from "@/components/shared/action-form";
import { RESEARCH_CATEGORIES } from "@/lib/i18n/labels";
import { uploadDataset } from "./actions";

const L = ({ children }: { children: React.ReactNode }) => <span className="mb-1.5 block text-sm font-medium text-ink-soft">{children}</span>;
export function DatasetForm() {
  const [pd, setPd] = React.useState(false);
  return (
    <ActionForm action={uploadDataset} submitLabel="Tekshiruvga yuborish" className="space-y-5" redirectTo="/openlab/data">
      <label className="block"><L>Nomi</L><input name="title" className="input" /><FieldError name="title" /></label>
      <label className="block"><L>Tavsif (nima o'lchangan, qachon, qanday)</L><textarea name="description" rows={4} className="textarea" /><FieldError name="description" /></label>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block"><L>Soha</L><select name="category" className="input">{RESEARCH_CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}</select></label>
        <label className="block"><L>Format</L><select name="format" className="input">{["csv", "xlsx", "json", "pdf"].map((f) => <option key={f} value={f}>{f.toUpperCase()}</option>)}</select></label>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block"><L>Manba nomi (majburiy)</L><input name="source_name" className="input" placeholder="Masalan: tashkilot yoki o'z kuzatuvim" /><FieldError name="source_name" /></label>
        <label className="block"><L>Manba havolasi</L><input name="source_url" className="input" placeholder="https://" /></label>
      </div>
      <label className="block"><L>Litsenziya (majburiy)</L><input name="license" className="input" list="licenses" placeholder="CC BY 4.0" /><FieldError name="license" />
        <datalist id="licenses"><option value="CC0 1.0" /><option value="CC BY 4.0" /><option value="CC BY-SA 4.0" /><option value="ODbL 1.0" /><option value="Manba shartlariga qarang" /></datalist></label>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block"><L>Fayl</L><input name="file" type="file" accept=".csv,.xlsx,.json,.pdf" className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-brand-50 file:px-3 file:py-2 file:text-sm file:font-medium file:text-brand-700" /></label>
        <label className="block"><L>yoki tashqi havola</L><input name="external_url" className="input" placeholder="https://" /></label>
      </div>
      <div className="space-y-3 rounded-2xl bg-canvas p-4 text-sm">
        <label className="flex items-start gap-3"><input type="checkbox" name="contains_personal_data" checked={pd} onChange={(e) => setPd(e.target.checked)} className="mt-0.5 h-4 w-4 accent-brand-600" />Datasetda shaxsga oid ma'lumot bor</label>
        {pd && <label className="block"><L>Ruxsat asosi (rozilik, anonimlashtirish)</L><textarea name="personal_data_authorization" rows={3} className="textarea text-sm" /><FieldError name="personal_data_authorization" /></label>}
        <label className="flex items-start gap-3"><input type="checkbox" name="rights_ack" className="mt-0.5 h-4 w-4 accent-brand-600" />Ushbu ma'lumotni ko'rsatilgan litsenziya bilan ulashishga huquqim bor va u o'ylab topilmagan.</label><FieldError name="rights_ack" />
      </div>
    </ActionForm>
  );
}
