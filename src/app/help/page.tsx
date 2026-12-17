import Link from "next/link";
import { Logo } from "@/components/layout/logo";

export const metadata = { title: "Yordam markazi" };
const SECTIONS = [
  ["start", "Boshlash", "Ro'yxatdan o'ting, onboarding'da qiziqish, ko'nikma va maqsadingizni belgilang. Dashboard va yo'l xaritangiz shunga qarab tuziladi."],
  ["opportunities", "Imkoniyatlar qanday tekshiriladi", "Moderator rasmiy manbani ochib tekshiradi va “Tasdiqlangan” belgisi bilan oxirgi tekshiruv sanasini saqlaydi. Foydalanuvchilar yuborgan e'lonlar tekshiruvgacha “Tasdiqlanmagan”. Muddati o'tganlar avtomatik ajratiladi. Ariza har doim tashkilotning rasmiy saytida topshiriladi — NEXTGEN kuzatuvi faqat shaxsiy rejangiz."],
  ["proofit", "PROOFIT baholash", "Har bir topshiriqning mezonlari va og'irligi oldindan ochiq. Mentor yoki tasdiqlangan ko'rib chiquvchi har mezonni 0–5 ball bilan baholaydi. Natija rasmiy kasbiy malaka hisoblanmaydi."],
  ["openlab", "OPENLAB: mas'uliyatli tadqiqot", "Manbani doim ko'rsating, ma'lumot o'ylab topmang. Odamlar ishtirok etsa — rozilik oling va shaxsiy ma'lumotni anonimlashtiring; 18 yoshgacha ishtirokchilar uchun ota-ona roziligi kerak. Nashrlar “ko'rilmagan” yoki “mentor ko'rigidan o'tgan” deb belgilanadi va jurnal peer-review maqolasi hisoblanmaydi."],
  ["guidelines", "Hamjamiyat qoidalari", "Hurmat, xavfsizlik va halollik. Haqorat, spam, firibgarlik va shaxsiy ma'lumotlarni oshkor qilish taqiqlanadi. Har qanday kontent yoki foydalanuvchi haqida “Shikoyat qilish” orqali xabar bering, kerak bo'lsa bloklang."],
  ["privacy", "Maxfiylik siyosati", "Profil sukut bo'yicha yopiq. Tug'ilgan sana so'ralmaydi, faqat yosh oralig'i. Kontakt va hujjatlar ommaga ko'rsatilmaydi. Hamkor tashkilotlar faqat siz ruxsat bergan portfolio ma'lumotlarini ko'radi. Ma'lumotlaringiz sotilmaydi. Hisobni Sozlamalardan to'liq o'chirishingiz mumkin."],
  ["terms", "Foydalanish shartlari", "Platforma yoshlar uchun bepul. Homiylik kontenti doim belgilanadi. Boshqalar huquqini buzuvchi kontent olib tashlanadi va hisob to'xtatilishi mumkin."],
];
export default function Page() {
  return (
    <div className="min-h-dvh bg-canvas">
      <header className="border-b border-line bg-white"><div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-5"><Logo /><Link href="/dashboard" className="text-sm font-medium text-brand-700">Ilovaga qaytish</Link></div></header>
      <main className="mx-auto max-w-4xl px-5 py-12">
        <h1 className="text-3xl font-semibold tracking-tight">Yordam markazi</h1>
        <nav className="mt-6 flex flex-wrap gap-2">{SECTIONS.map(([id, t]) => <a key={id} href={`#${id}`} className="chip">{t}</a>)}</nav>
        <div className="mt-10 space-y-5">{SECTIONS.map(([id, t, b]) => <section key={id} id={id} className="card scroll-mt-6 p-6"><h2 className="text-lg font-semibold">{t}</h2><p className="mt-2 leading-relaxed text-ink-soft">{b}</p></section>)}</div>
      </main>
    </div>
  );
}
