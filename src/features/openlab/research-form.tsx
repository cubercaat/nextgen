"use client";
import * as React from "react";
import { ShieldCheck } from "lucide-react";
import { ActionForm, FieldError } from "@/components/shared/action-form";
import { REGIONS, RESEARCH_CATEGORIES, RESEARCH_ROLES } from "@/lib/i18n/labels";
import { createResearch } from "./actions";

const L = ({ children, hint }: { children: React.ReactNode; hint?: string }) => (
  <span className="mb-1.5 block text-sm font-medium text-ink-soft">{children}{hint && <span className="ml-1 font-normal text-ink-faint">· {hint}</span>}</span>);

export function ResearchForm() {
  const [human, setHuman] = React.useState(false);
  return (
    <ActionForm action={createResearch} submitLabel="Loyihani yaratish" className="space-y-6" redirectTo="/openlab/projects">
      <label className="block"><L>Loyiha nomi</L><input name="title" className="input" /><FieldError name="title" /></label>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block"><L>Ilmiy soha</L><select name="category" className="input">{RESEARCH_CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}</select></label>
        <label className="block"><L hint="xaritada ko'rinadi">Hudud</L><select name="region_code" className="input"><option value="">Hudud ko'rsatilmagan / onlayn</option>
          {REGIONS.map((r) => <option key={r.code} value={r.code}>{r.name}</option>)}</select></label>
      </div>
      <label className="block"><L>Muammo bayoni</L><textarea name="problem" rows={3} className="textarea" /><FieldError name="problem" /></label>
      <label className="block"><L>Tadqiqot savoli</L><input name="research_question" className="input" placeholder="Masalan: X omil Y ga qanday ta'sir qiladi?" /><FieldError name="research_question" /></label>
      <label className="block"><L hint="har qatorda bittadan">Maqsadlar</L><textarea name="objectives" rows={3} className="textarea" /></label>
      <label className="block"><L>Metodologiya</L><textarea name="methodology" rows={4} className="textarea" placeholder="Ma'lumot qanday yig'iladi va tahlil qilinadi?" /><FieldError name="methodology" /></label>
      <label className="block"><L>Kutilayotgan natijalar</L><textarea name="expected_outcomes" rows={2} className="textarea" /></label>
      <label className="block"><L hint="Nomi | https://havola | litsenziya — har qatorda">Ma'lumot manbalari</L><textarea name="data_sources" rows={3} className="textarea font-mono text-sm" placeholder="OpenAQ | https://openaq.org | manba shartlari" /></label>
      <label className="block"><L hint="vergul bilan">Kerakli ko'nikmalar</L><input name="required_skills" className="input" placeholder="Python, Statistika, GIS" /></label>
      <fieldset><L>Jamoaga kerakli rollar</L><div className="flex flex-wrap gap-2">{RESEARCH_ROLES.filter((r) => r.value !== "lead").map((r) => (
        <label key={r.value} className="chip cursor-pointer has-[:checked]:border-brand-600 has-[:checked]:bg-brand-50 has-[:checked]:text-brand-800"><input type="checkbox" name="open_roles" value={r.value} className="sr-only" />{r.label}</label>))}</div></fieldset>

      <div className="rounded-2xl border border-line bg-canvas p-5">
        <p className="flex items-center gap-2 font-semibold"><ShieldCheck className="h-5 w-5 text-brand-700" />Tadqiqot etikasi</p>
        <label className="mt-4 flex items-start gap-3 text-sm"><input type="checkbox" name="involves_human_participants" checked={human} onChange={(e) => setHuman(e.target.checked)} className="mt-0.5 h-4 w-4 accent-brand-600" />
          Tadqiqotda odamlar ishtirok etadi (so'rovnoma, intervyu, kuzatuv)</label>
        {human && <label className="mt-3 block"><L>Rozilik olish va maxfiylik rejasi</L>
          <textarea name="consent_plan" rows={3} className="textarea text-sm" placeholder="Ishtirokchilardan rozilik qanday olinadi? Shaxsiy ma'lumotlar qanday himoyalanadi yoki anonimlashtiriladi? 18 yoshdan kichiklar uchun ota-ona roziligi?" /><FieldError name="consent_plan" /></label>}
        <label className="mt-4 flex items-start gap-3 text-sm"><input type="checkbox" name="ethics_ack" className="mt-0.5 h-4 w-4 accent-brand-600" />
          <span>Mas'uliyatli tadqiqot qoidalariga amal qilaman: manbalarni ko'rsataman, ma'lumot o'ylab topmayman, shaxsiy ma'lumotlarni ruxsatsiz e'lon qilmayman.</span></label>
        <FieldError name="ethics_ack" />
      </div>
    </ActionForm>
  );
}
