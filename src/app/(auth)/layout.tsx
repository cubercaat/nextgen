import { Logo } from "@/components/layout/logo";
import { Compass, Trophy, Map, Lightbulb, FlaskConical } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_minmax(0,560px)]">
      <div className="flex flex-col px-6 py-6 sm:px-10">
        <Logo />
        <div className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-10">{children}</div>
        <p className="text-center text-xs text-ink-faint">© NEXTGEN · Yoshlar uchun bepul</p>
      </div>
      <div className="relative hidden overflow-hidden bg-brand-800 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute inset-0 opacity-[0.08] grid-bg" />
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand-400/30 blur-3xl" />
        <div className="relative">
          <p className="text-sm font-medium text-brand-200">One platform. Unlimited possibilities.</p>
          <h2 className="mt-4 text-[34px] font-semibold leading-tight tracking-tight">Kelajaging uchun barcha imkoniyatlar — bitta platformada.</h2>
        </div>
        <div className="relative grid gap-3">
          {[[Compass, "Imkoniyatlar", "Stipendiya, grant, amaliyot va tanlovlar"], [Trophy, "PROOFIT", "Ko'nikmani amalda isbotlang"],
            [Map, "FUTUREMAP", "Shaxsiy rivojlanish yo'l xaritasi"], [Lightbulb, "IDEA FACTORY", "G'oyadan loyihagacha"],
            [FlaskConical, "OPENLAB", "Ilm faqat laboratoriyada emas"]].map(([I, a, b]) => {
            const Icon = I as typeof Compass;
            return (
              <div key={a as string} className="flex items-center gap-4 rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10 backdrop-blur">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-white/10"><Icon className="h-5 w-5" /></span>
                <div><p className="font-semibold">{a as string}</p><p className="text-sm text-brand-100/80">{b as string}</p></div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
