import Link from "next/link";
import {
  ArrowRight, BadgeCheck, Bookmark, Building2, CheckCircle2, Compass, FlaskConical, GraduationCap, Lightbulb, Lock,
  Map, Search, ShieldCheck, Sparkles, Trophy, Users, Bell, LayoutGrid, Circle, Briefcase, Globe2, BarChart3,
} from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { LinkButton } from "@/components/ui";
import { getDict } from "@/lib/i18n/server";

const MODULES = [
  { icon: Compass, name: "Opportunities", title: "Imkoniyatlarni toping", body: "Stipendiya, grant, amaliyot, xakaton va kurslar — tasdiqlangan manbalar, muddat eslatmalari va ariza kuzatuvi bilan.", href: "#opportunities" },
  { icon: Trophy, name: "PROOFIT", title: "Ko'nikmani isbotlang", body: "Sertifikat emas — amaliy topshiriqlar. Mezonlar ochiq, mentor bahosi shaffof, natijalar portfolioga tushadi.", href: "#proofit" },
  { icon: Map, name: "FUTUREMAP", title: "Yo'lingizni chizing", body: "Maqsadingizga qarab bosqichma-bosqich yo'l xaritasi: bepul resurslar, amaliyot va mos imkoniyatlar.", href: "#futuremap" },
  { icon: Lightbulb, name: "IDEA FACTORY", title: "G'oyani loyihaga aylantiring", body: "G'oyani e'lon qiling, jamoa yig'ing, vazifalar va bosqichlar bilan haqiqiy loyiha quring.", href: "#ideas" },
  { icon: FlaskConical, name: "OPENLAB", title: "Ochiq tadqiqot qiling", body: "Tadqiqot jamoalari, ochiq ma'lumotlar, xarita, vizualizatsiya va mentor ko'rigi — ilm faqat laboratoriyada emas.", href: "#openlab" },
];

const FAQ = [
  ["NEXTGEN haqiqatan bepulmi?", "Ha. Yoshlar uchun barcha asosiy imkoniyatlar bepul. Platforma universitetlar, kompaniyalar va homiylar bilan hamkorlik orqali daromad qiladi — foydalanuvchi ma'lumotlari sotilmaydi."],
  ["Imkoniyatlar qanchalik ishonchli?", "Har bir e'lon rasmiy manba havolasi bilan saqlanadi. Moderatorlar tekshirgan e'lonlar \"Tasdiqlangan\" belgisini va oxirgi tekshiruv sanasini oladi. Tekshirilmagan va muddati o'tganlar alohida belgilanadi."],
  ["PROOFIT bahosi rasmiy sertifikatmi?", "Yo'q. Baholar ochiq mezonlar asosida mentor yoki tasdiqlangan ko'rib chiquvchi tomonidan beriladi va qanday baholanganini ko'rasiz. Bu rasmiy kasbiy malaka o'rnini bosmaydi."],
  ["Shaxsiy ma'lumotlarim kimga ko'rinadi?", "Profilingiz sukut bo'yicha yopiq. Tug'ilgan sana, kontaktlar va hujjatlar ommaga ko'rsatilmaydi. Tashkilotlar faqat siz ruxsat bergan portfolio ma'lumotlarini ko'radi."],
  ["Tashkilotlar qanday qo'shiladi?", "Hamkorlar portali orqali profil yaratiladi; \"tasdiqlangan\" maqomni faqat admin tekshiruvidan so'ng oladi. Homiylik kontenti har doim belgilanadi."],
];

export default async function Landing() {
  const { t } = await getDict();
  return (
    <div className="bg-white">
      {/* 1. Navigation */}
      <header className="sticky top-0 z-40 border-b border-transparent bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
          <Logo />
          <nav className="hidden items-center gap-8 text-sm font-medium text-ink-muted md:flex">
            <a href="#modules" className="hover:text-ink">{t.landing.navFeatures}</a>
            <a href="#how" className="hover:text-ink">{t.landing.navHow}</a>
            <a href="#partners" className="hover:text-ink">{t.landing.navPartners}</a>
            <a href="#faq" className="hover:text-ink">{t.landing.navFaq}</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/login" className="hidden h-10 items-center rounded-xl px-3 text-sm font-medium text-ink-soft hover:bg-canvas sm:inline-flex">{t.landing.login}</Link>
            <LinkButton href="/signup" size="sm">Boshlash</LinkButton>
          </div>
        </div>
      </header>

      {/* 2. Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_50%_0%,#DDF5ED_0%,rgba(255,255,255,0)_70%)]" />
        <div className="absolute inset-x-0 top-0 h-[520px] opacity-50 grid-bg [mask-image:radial-gradient(60%_60%_at_50%_0%,#000,transparent)]" />
        <div className="relative mx-auto max-w-7xl px-5 pb-10 pt-16 text-center sm:px-8 sm:pt-24">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-white/80 px-3 py-1 text-[13px] font-medium text-brand-800 shadow-card">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />{t.landing.heroBadge}
          </span>
          <h1 className="mx-auto mt-6 max-w-4xl text-[40px] font-semibold leading-[1.05] tracking-[-0.035em] sm:text-6xl lg:text-[72px]">
            {t.landing.heroTitle}
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-ink-muted sm:text-xl">{t.landing.heroSub}</p>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <LinkButton href="/signup" size="lg" className="w-full sm:w-auto">{t.landing.ctaPrimary}<ArrowRight className="h-4 w-4" /></LinkButton>
            <LinkButton href="#modules" size="lg" variant="secondary" className="w-full sm:w-auto">{t.landing.ctaSecondary}</LinkButton>
          </div>
          <p className="mt-4 text-sm text-ink-faint">“Kelajaging uchun barcha imkoniyatlar — bitta platformada.”</p>
          <HeroPreview />
        </div>
      </section>

      {/* 3. Introduction */}
      <section className="border-y border-line bg-canvas">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:items-center">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">NEXTGEN yoshlarga nima qila olishini aytmaydi. <span className="text-brand-700">U buni amalda qilish uchun vositalar beradi.</span></h2>
          <div className="grid grid-cols-3 gap-4 text-center">
            {[["5", "bog'langan modul"], ["1", "yagona profil"], ["0", "so'm — yoshlar uchun"]].map(([n, l]) => (
              <div key={l} className="card p-5"><p className="text-4xl font-semibold tracking-tight text-brand-700">{n}</p><p className="mt-1 text-sm text-ink-muted">{l}</p></div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Modules */}
      <section id="modules" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
        <p className="eyebrow text-brand-700">Ekotizim</p>
        <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-[44px] sm:leading-[1.1]">Bitta hisob. Beshta bir-biriga bog'langan vosita.</h2>
        <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((m, i) => (
            <a key={m.name} href={m.href} className={`card card-hover group p-7 ${i === 0 ? "lg:row-span-2 lg:flex lg:flex-col" : ""}`}>
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-200/60"><m.icon className="h-5 w-5" /></span>
              <p className="mt-6 text-xs font-semibold tracking-[0.1em] text-ink-faint">{m.name.toUpperCase()}</p>
              <h3 className="mt-1.5 text-xl font-semibold">{m.title}</h3>
              <p className="mt-2 text-[15px] text-ink-muted">{m.body}</p>
              {i === 0 && (
                <div className="mt-8 space-y-2 lg:mt-auto">
                  {["Stipendiyalar", "Amaliyotlar", "Xakatonlar", "Grantlar", "Bepul kurslar"].map((x, j) => (
                    <div key={x} className="flex items-center justify-between rounded-xl bg-canvas px-4 py-3 text-sm">
                      <span className="font-medium">{x}</span><span className="text-ink-faint">{[12, 8, 5, 9, 21][j]} ta yangi</span>
                    </div>
                  ))}
                  <p className="pt-1 text-[11px] text-ink-faint">Raqamlar — namunaviy</p>
                </div>
              )}
              <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-brand-700 opacity-0 transition group-hover:opacity-100">Batafsil<ArrowRight className="h-3.5 w-3.5" /></span>
            </a>
          ))}
        </div>
      </section>

      {/* 5. How it works */}
      <section id="how" className="bg-ink text-white">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
          <p className="eyebrow text-brand-300">Qanday ishlaydi</p>
          <h2 className="mt-3 max-w-xl text-3xl font-semibold tracking-tight sm:text-4xl">To'rt qadamda maqsaddan natijagacha</h2>
          <div className="mt-12 grid gap-px overflow-hidden rounded-3xl bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
            {[["01", "Profil yarating", "Qiziqish, ko'nikma va maqsadingizni 2 daqiqada belgilang."],
              ["02", "Yo'l xaritasini oling", "FUTUREMAP bosqichlar, resurslar va muddatlarni tuzadi."],
              ["03", "Amalda isbotlang", "PROOFIT topshiriqlari, jamoaviy loyihalar va tadqiqotlar."],
              ["04", "Imkoniyatni qo'lga kiriting", "Mos stipendiya, amaliyot va dasturlarga portfolio bilan topshiring."]].map(([n, a, b]) => (
              <div key={n} className="bg-ink p-7"><p className="font-mono text-sm text-brand-300">{n}</p><h3 className="mt-6 text-lg font-semibold">{a}</h3><p className="mt-2 text-sm text-white/60">{b}</p></div>
            ))}
          </div>
        </div>
      </section>

      {/* 6–10. Module previews */}
      <section className="mx-auto max-w-7xl space-y-24 px-5 py-24 sm:px-8">
        <Preview id="opportunities" eyebrow="Opportunities" title="Faqat ishonchli imkoniyatlar" body="Har bir e'londa rasmiy havola, talablar, kerakli hujjatlar va muddat. Tasdiqlanmagan va muddati o'tgan e'lonlar aniq belgilanadi. Arizani kuzatish — shaxsiy rejangiz uchun; ariza esa tashkilotning rasmiy saytida topshiriladi."
          points={["Siz uchun tavsiya — sababi bilan", "Muddat eslatmalari", "8 bosqichli ariza kuzatuvi"]}>
          <div className="space-y-3">
            {[["Kelajak dasturchilari stipendiyasi", "Stipendiya", "5 kun qoldi", true], ["Frontend — yozgi amaliyot", "Amaliyot", "12 kun", false], ["Orol iqlim xakatoni", "Xakaton", "9 kun", false]].map(([a, b, c, hot]) => (
              <div key={a as string} className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-card ring-1 ring-line">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 font-bold text-brand-700">{(a as string)[0]}</span>
                <div className="min-w-0 flex-1"><p className="truncate font-medium">{a as string}</p><p className="text-sm text-ink-muted">{b as string}</p></div>
                <span className={`rounded-md px-2 py-0.5 text-xs font-medium ${hot ? "bg-rose-50 text-rose-700" : "bg-slate-100 text-slate-700"}`}>{c as string}</span>
                <Bookmark className="h-4 w-4 text-ink-faint" />
              </div>
            ))}
          </div>
        </Preview>
        <Preview id="proofit" eyebrow="PROOFIT" title="Portfolio o'zi yig'iladi" body="Amaliy topshiriqni bajaring — natija, havolalar va mentor izohi portfolioga avtomatik tushadi. Har bir mezon va uning og'irligi oldindan ochiq." reverse
          points={["Boshlang'ich → Yuqori daraja", "Ochiq baholash mezonlari", "Ommaviy portfolio havolasi"]}>
          <div className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-line">
            <div className="flex items-center justify-between"><p className="font-semibold">Responsiv landing sahifa</p><span className="rounded-md bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700">Mentor bahosi</span></div>
            {[["Layout va responsivlik", 100, 35], ["Kod sifati", 80, 25], ["Accessibility", 80, 20], ["Dizaynga sodiqlik", 80, 20]].map(([l, v, w]) => (
              <div key={l as string} className="mt-4"><div className="flex justify-between text-sm"><span>{l as string} <span className="text-ink-faint">· {w as number}%</span></span><span className="font-medium">{(v as number) / 20}/5</span></div>
                <div className="mt-1.5 h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-brand-600" style={{ width: `${v}%` }} /></div></div>
            ))}
            <p className="mt-5 border-t border-line pt-4 text-2xl font-semibold">86<span className="text-base text-ink-faint">/100</span></p>
          </div>
        </Preview>
        <Preview id="futuremap" eyebrow="FUTUREMAP" title="Har bir maqsadga — aniq yo'l" body="Maqsadingiz va boshlang'ich darajangiz asosida bosqichlar, bepul resurslar, amaliy topshiriqlar va mos imkoniyatlar. AI kaliti bo'lmasa — ochiq qoidalar asosidagi generator ishlaydi."
          points={["Interaktiv bosqichlar", "Progress va yutuqlar", "PROOFIT va OPENLAB bilan bog'liq"]}>
          <div className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-line">
            <div className="flex items-center">
              {["Web asoslari", "JavaScript", "React", "Backend", "Ish"].map((s, i) => (
                <div key={s} className="flex flex-1 items-center">
                  <div className="flex flex-col items-center gap-2">
                    <span className={`grid h-9 w-9 place-items-center rounded-full text-xs font-semibold ${i < 2 ? "bg-brand-600 text-white" : i === 2 ? "bg-brand-100 text-brand-800 ring-2 ring-brand-600" : "bg-slate-100 text-ink-faint"}`}>{i < 2 ? <CheckCircle2 className="h-4 w-4" /> : i + 1}</span>
                    <span className="hidden text-[11px] font-medium text-ink-muted sm:block">{s}</span>
                  </div>
                  {i < 4 && <span className={`mx-1 h-px flex-1 ${i < 2 ? "bg-brand-600" : "bg-line"}`} />}
                </div>
              ))}
            </div>
            <div className="mt-6 rounded-xl bg-canvas p-4"><p className="eyebrow">Joriy bosqich</p><p className="mt-1 font-semibold">Frontend freymvork</p>
              <div className="mt-3 h-2 rounded-full bg-white"><div className="h-2 w-[45%] rounded-full bg-brand-600" /></div></div>
          </div>
        </Preview>
        <Preview id="ideas" eyebrow="IDEA FACTORY" title="G'oyalar yig'ilmaydi — quriladi" body="Muammo va yechimni e'lon qiling, kerakli rollarni belgilang, arizalarni qabul qiling va jamoa bilan vazifalar taxtasida ishlang." reverse
          points={["7 bosqich: G'oya → Ishga tushgan", "Jamoa arizalari", "Vazifalar taxtasi va bosqichlar"]}>
          <div className="grid grid-cols-3 gap-3">
            {[["Qilinadi", ["Narxlash gipotezasi", "Repetitor kartasi"]], ["Jarayonda", ["Ro'yxatdan o'tish"]], ["Bajarildi", ["Intervyu xulosasi"]]].map(([c, items]) => (
              <div key={c as string} className="rounded-2xl bg-canvas p-3"><p className="mb-2 px-1 text-xs font-semibold text-ink-muted">{c as string}</p>
                {(items as string[]).map((x) => <div key={x} className="mb-2 rounded-xl bg-white p-3 text-sm shadow-card ring-1 ring-line">{x}</div>)}</div>
            ))}
          </div>
        </Preview>
        <Preview id="openlab" eyebrow="OPENLAB" title="Ilm faqat laboratoriyada emas" body="Tadqiqot jamoalariga qo'shiling, ochiq ma'lumotlar bilan ishlang, O'zbekiston xaritasida loyihalarni kuzating va natijalarni mentor ko'rigi bilan nashr qiling. Manba va litsenziya har doim ko'rsatiladi."
          points={["Open Data markazi", "Vizualizatsiya laboratoriyasi", "Tadqiqot daftari va nashrlar"]}>
          <div className="relative overflow-hidden rounded-2xl bg-white p-5 shadow-card ring-1 ring-line">
            <div className="lab-grid absolute inset-0 opacity-60" />
            <div className="relative flex h-44 items-end gap-2">
              {[62, 55, 41, 30, 24, 21, 22, 23, 27, 38, 51, 60].map((v, i) => <div key={i} className="flex-1 rounded-t-md bg-brand-600/80" style={{ height: `${v * 1.4}%` }} />)}
            </div>
            <p className="relative mt-3 text-xs text-ink-faint">Sintetik namuna ma'lumoti · CC0</p>
          </div>
        </Preview>
      </section>

      {/* 10–12. Benefits */}
      <section id="partners" className="border-t border-line bg-canvas">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
          <h2 className="max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">Hamma uchun foydali ekotizim</h2>
          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            {[{ icon: GraduationCap, t: "Talabalar uchun", p: ["Bepul imkoniyatlar va eslatmalar", "Amaliy portfolio", "Jamoa va mentorlar"] },
              { icon: Building2, t: "Universitetlar uchun", p: ["Talabalarga imkoniyat e'lon qilish", "Tadqiqot tanlovlari (OPENLAB)", "Faollik tahlili (anonim)"] },
              { icon: Briefcase, t: "Bizneslar uchun", p: ["Amaliyot va ish e'lonlari", "Homiylik topshiriqlari", "Ruxsat berilgan portfoliolarni ko'rish"] }].map((b) => (
              <div key={b.t} className="card p-7">
                <b.icon className="h-6 w-6 text-brand-700" /><h3 className="mt-5 text-lg font-semibold">{b.t}</h3>
                <ul className="mt-4 space-y-2.5">{b.p.map((x) => <li key={x} className="flex gap-2.5 text-[15px] text-ink-muted"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />{x}</li>)}</ul>
              </div>
            ))}
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {[[ShieldCheck, "Ma'lumot sotilmaydi"], [BadgeCheck, "Homiylik doim belgilanadi"], [Lock, "Profil sukut bo'yicha yopiq"]].map(([I, l]) => {
              const Icon = I as typeof Lock;
              return <div key={l as string} className="flex items-center gap-3 rounded-2xl bg-white px-5 py-4 text-sm font-medium ring-1 ring-line"><Icon className="h-5 w-5 text-brand-700" />{l as string}</div>;
            })}
          </div>
        </div>
      </section>

      {/* 13. FAQ */}
      <section id="faq" className="mx-auto max-w-3xl px-5 py-20 sm:px-8 sm:py-24">
        <h2 className="text-center text-3xl font-semibold tracking-tight sm:text-4xl">Ko'p beriladigan savollar</h2>
        <div className="mt-10 divide-y divide-line rounded-2xl border border-line">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group p-5 [&_summary::-webkit-details-marker]:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">{q}
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-canvas text-ink-muted transition group-open:rotate-45">+</span></summary>
              <p className="mt-3 text-[15px] text-ink-muted">{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* 14. CTA */}
      <section className="px-5 pb-20 sm:px-8">
        <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[32px] bg-brand-700 px-6 py-16 text-center text-white sm:py-20">
          <div className="absolute inset-0 opacity-10 grid-bg" />
          <div className="absolute -bottom-32 left-1/2 h-72 w-[600px] -translate-x-1/2 rounded-full bg-brand-400/40 blur-3xl" />
          <h2 className="relative text-3xl font-semibold tracking-tight sm:text-5xl">Keyingi imkoniyatingiz shu yerdan boshlanadi.</h2>
          <p className="relative mx-auto mt-4 max-w-xl text-brand-100">Ro'yxatdan o'tish 1 daqiqa. Hech qanday to'lov yo'q.</p>
          <LinkButton href="/signup" size="lg" variant="secondary" className="relative mt-8 border-0">{t.landing.ctaPrimary}<ArrowRight className="h-4 w-4" /></LinkButton>
        </div>
      </section>

      {/* 15. Footer */}
      <footer className="border-t border-line">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div><Logo /><p className="mt-4 max-w-xs text-sm text-ink-muted">One platform. Unlimited possibilities. O'zbekiston yoshlari uchun ochiq rivojlanish ekotizimi.</p></div>
          {[["Modullar", [["Imkoniyatlar", "/opportunities"], ["PROOFIT", "/proofit"], ["FUTUREMAP", "/futuremap"], ["IDEA FACTORY", "/ideas"], ["OPENLAB", "/openlab"]]],
            ["Hamkorlar", [["Hamkorlar portali", "/partners"], ["Imkoniyat yuborish", "/opportunities/submit"]]],
            ["Yordam", [["Yordam markazi", "/help"], ["Hamjamiyat qoidalari", "/help#guidelines"], ["Maxfiylik", "/help#privacy"]]]].map(([h, ls]) => (
            <div key={h as string}><p className="text-sm font-semibold">{h as string}</p>
              <ul className="mt-3 space-y-2">{(ls as string[][]).map(([l, href]) => <li key={l}><Link href={href} className="text-sm text-ink-muted hover:text-ink">{l}</Link></li>)}</ul></div>
          ))}
        </div>
        <p className="border-t border-line py-6 text-center text-xs text-ink-faint">© {new Date().getFullYear()} NEXTGEN. Barcha huquqlar himoyalangan.</p>
      </footer>
    </div>
  );
}

function Preview({ id, eyebrow, title, body, points, children, reverse }: {
  id: string; eyebrow: string; title: string; body: string; points: string[]; children: React.ReactNode; reverse?: boolean;
}) {
  return (
    <div id={id} className="grid scroll-mt-24 items-center gap-10 lg:grid-cols-2 lg:gap-16">
      <div className={reverse ? "lg:order-2" : ""}>
        <p className="eyebrow text-brand-700">{eyebrow}</p>
        <h3 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h3>
        <p className="mt-4 text-[17px] text-ink-muted">{body}</p>
        <ul className="mt-6 space-y-2.5">{points.map((p) => <li key={p} className="flex items-center gap-2.5 font-medium"><CheckCircle2 className="h-5 w-5 text-brand-600" />{p}</li>)}</ul>
      </div>
      <div className="rounded-[28px] bg-gradient-to-br from-brand-50 to-canvas p-5 ring-1 ring-line sm:p-8">{children}</div>
    </div>
  );
}

function HeroPreview() {
  return (
    <div className="relative mx-auto mt-16 max-w-6xl">
      <div className="absolute -inset-x-10 -bottom-10 top-20 rounded-[48px] bg-brand-200/40 blur-3xl" />
      <div className="relative overflow-hidden rounded-[22px] border border-line bg-white text-left shadow-pop ring-8 ring-white/60">
        <div className="flex">
          <div className="hidden w-52 shrink-0 border-r border-line p-4 md:block">
            <div className="mb-6 flex items-center gap-2"><span className="h-6 w-6 rounded-lg bg-brand-600" /><span className="text-sm font-bold">NEXTGEN</span></div>
            {[[LayoutGrid, "Bosh sahifa", true], [Compass, "Imkoniyatlar"], [Trophy, "PROOFIT"], [Map, "FUTUREMAP"], [Lightbulb, "IDEA FACTORY"], [FlaskConical, "OPENLAB"], [Users, "Hamjamiyat"]].map(([I, l, a]) => {
              const Icon = I as typeof Map;
              return <div key={l as string} className={`mb-1 flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] ${a ? "bg-brand-50 font-medium text-brand-800" : "text-ink-muted"}`}><Icon className="h-4 w-4" />{l as string}</div>;
            })}
          </div>
          <div className="min-w-0 flex-1 bg-canvas/60 p-4 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div><p className="text-lg font-semibold">Xayrli tong, Dilnoza</p><p className="text-xs text-ink-muted">Keyingi imkoniyatingiz shu yerdan boshlanadi.</p></div>
              <div className="hidden items-center gap-2 sm:flex"><div className="flex h-9 w-56 items-center gap-2 rounded-lg border border-line bg-white px-3 text-xs text-ink-faint"><Search className="h-3.5 w-3.5" />Qidirish…</div>
                <span className="grid h-9 w-9 place-items-center rounded-lg border border-line bg-white"><Bell className="h-4 w-4 text-ink-muted" /></span></div>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[["Mos imkoniyatlar", "24"], ["Saqlanganlar", "7"], ["Ko'nikmalar", "9"], ["Yo'l xarita", "38%"]].map(([l, v]) => (
                <div key={l} className="rounded-xl border border-line bg-white p-3.5"><p className="text-[11px] text-ink-muted">{l}</p><p className="mt-2 text-2xl font-semibold">{v}</p></div>
              ))}
            </div>
            <div className="mt-3 grid gap-3 lg:grid-cols-[1.6fr_1fr]">
              <div className="rounded-xl border border-line bg-white p-4">
                <p className="text-sm font-semibold">Siz uchun tavsiya</p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {[["Stipendiya", "Kelajak dasturchilari", "5 kun"], ["Amaliyot", "Frontend dasturchi", "12 kun"]].map(([a, b, c]) => (
                    <div key={b} className="rounded-lg bg-canvas p-3"><span className="text-[10px] font-medium text-brand-700">{a}</span><p className="mt-1 text-[13px] font-medium">{b}</p>
                      <div className="mt-2 flex items-center justify-between"><span className="rounded bg-rose-50 px-1.5 text-[10px] text-rose-700">{c}</span><Sparkles className="h-3 w-3 text-brand-600" /></div></div>
                  ))}
                </div>
              </div>
              <div className="rounded-xl border border-line bg-white p-4">
                <p className="text-sm font-semibold">Haftalik faollik</p>
                <div className="mt-4 flex h-20 items-end gap-1.5">{[30, 55, 25, 70, 45, 15, 8].map((h, i) => <div key={i} className="flex-1 rounded bg-brand-600" style={{ height: `${h}%`, opacity: 0.35 + h / 140 }} />)}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="relative mt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-ink-faint">
        <span className="inline-flex items-center gap-1.5"><Globe2 className="h-3.5 w-3.5" />O'zbek · Русский · English</span>
        <span className="inline-flex items-center gap-1.5"><BarChart3 className="h-3.5 w-3.5" />Ochiq baholash</span>
        <span className="inline-flex items-center gap-1.5"><Circle className="h-2 w-2 fill-brand-500 text-brand-500" />Ko'rinish — interfeys namunasi</span>
      </div>
    </div>
  );
}
