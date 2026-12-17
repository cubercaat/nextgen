import { BadgeCheck, BarChart3, Building2, Compass, Lock, Megaphone, Search, Trophy } from "lucide-react";
import { Card, CardHeader, LinkButton, PageHeader } from "@/components/ui";
import { ActionForm, FieldError } from "@/components/shared/action-form";
import { createOrganization } from "@/features/admin/partner-actions";

export const metadata = { title: "Hamkorlar portali" };
const L = ({ children }: { children: React.ReactNode }) => <span className="mb-1.5 block text-sm font-medium text-ink-soft">{children}</span>;

export default function Page() {
  return (
    <>
      <PageHeader title="Hamkorlar portali" subtitle="Universitetlar, kompaniyalar, NNT va inkubatorlar uchun. NEXTGEN yoshlar uchun bepul — hamkorlik platformani qo'llab-quvvatlaydi." />
      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {[[Compass, "Imkoniyat va amaliyot e'lon qilish", "Moderatsiyadan so'ng chop etiladi"], [Trophy, "Homiylik topshiriqlari", "PROOFIT va OPENLAB tanlovlari — doim “Homiylik” belgisi bilan"],
          [Search, "Portfoliolarni ko'rish", "Faqat foydalanuvchi ruxsat bergan ma'lumotlar"], [BarChart3, "Analitika", "Anonim, agregatsiyalangan ko'rsatkichlar"],
          [Megaphone, "Startap tadbirlari", "Akselerator va demo-day'lar"], [Lock, "Maxfiylik", "Shaxsiy ma'lumotlar sotilmaydi va eksport qilinmaydi"]].map(([I, a, b]) => {
          const Icon = I as typeof Compass;
          return <Card key={a as string} className="p-5"><Icon className="h-5 w-5 text-brand-700" /><p className="mt-3 font-semibold">{a as string}</p><p className="mt-1 text-sm text-ink-muted">{b as string}</p></Card>;
        })}
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <Card><CardHeader icon={<Building2 className="h-[18px] w-[18px]" />} title="Tashkilot profilini yaratish" subtitle="“Tasdiqlangan” maqom admin tekshiruvidan keyin beriladi" />
          <ActionForm action={createOrganization} submitLabel="Arizani yuborish" className="space-y-5 p-6">
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block"><L>Tashkilot nomi</L><input name="name" className="input" /><FieldError name="name" /></label>
              <label className="block"><L>Turi</L><select name="type" className="input"><option value="university">Universitet</option><option value="company">Kompaniya</option><option value="education">Ta'lim markazi</option><option value="ngo">NNT</option><option value="incubator">Inkubator</option><option value="sponsor">Homiy</option></select></label>
            </div>
            <div className="grid gap-5 sm:grid-cols-3">
              <label className="block"><L>Manzil (slug)</L><input name="slug" className="input" placeholder="masalan-universitet" /><FieldError name="slug" /></label>
              <label className="block"><L>Veb-sayt</L><input name="website" className="input" placeholder="https://" /></label>
              <label className="block"><L>Shahar</L><input name="city" className="input" /></label>
            </div>
            <label className="block"><L>Tavsif</L><textarea name="description" rows={4} className="textarea" /><FieldError name="description" /></label>
          </ActionForm></Card>
        <Card className="h-fit p-5"><p className="flex items-center gap-2 font-semibold"><BadgeCheck className="h-4 w-4 text-brand-700" />Tasdiqlash jarayoni</p>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-ink-soft"><li>Ariza yuboriladi</li><li>Admin rasmiy sayt va hujjatlarni tekshiradi</li><li>Tasdiqlangach hamkor imkoniyatlari ochiladi</li></ol>
          <LinkButton href="/opportunities/submit" variant="secondary" size="sm" className="mt-5 w-full">Imkoniyat yuborish</LinkButton></Card>
      </div>
    </>
  );
}
