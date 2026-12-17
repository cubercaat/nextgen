"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Cpu, Briefcase, Palette, Atom, BookOpen, HeartHandshake, Leaf, Landmark, Plus } from "lucide-react";
import { Button, Field, Progress } from "@/components/ui";
import { Logo } from "@/components/layout/logo";
import { useActionToast } from "@/components/ui/toast";
import { completeOnboarding, skipOnboarding, type OnboardingInput } from "@/features/account/actions";
import { GOALS } from "@/lib/data/roadmap-templates";
import { cn } from "@/lib/utils";

const INTERESTS = [
  { k: "technology", l: "Texnologiya", i: Cpu }, { k: "business", l: "Biznes", i: Briefcase }, { k: "design", l: "Dizayn", i: Palette },
  { k: "science", l: "Fan", i: Atom }, { k: "education", l: "Ta'lim", i: BookOpen }, { k: "social", l: "Ijtimoiy loyihalar", i: HeartHandshake },
  { k: "environment", l: "Ekologiya", i: Leaf }, { k: "policy", l: "Davlat va huquq", i: Landmark },
];
const SKILLS = ["JavaScript", "Python", "React", "SQL", "Figma", "UI/UX", "Excel", "Marketing", "Copywriting", "Data Analytics",
  "Cybersecurity", "Networking", "Public speaking", "Project Management", "English", "Research", "Photoshop", "Finance"];
const LANGS = [["uz", "O'zbek"], ["ru", "Русский"], ["en", "English"], ["tr", "Türkçe"], ["de", "Deutsch"], ["ko", "한국어"]] as const;
const STEPS = ["Shaxsiy ma'lumot", "Qiziqishlar", "Ko'nikmalar", "Maqsad", "Tillar", "Tajriba"];

export function OnboardingFlow({ initialName, demo }: { initialName: string; demo: boolean }) {
  const router = useRouter();
  const show = useActionToast();
  const [step, setStep] = React.useState(0);
  const [pending, start] = React.useTransition();
  const [custom, setCustom] = React.useState("");
  const [d, setD] = React.useState<OnboardingInput>({
    full_name: initialName, age_range: "18-21", city: "", education_level: "bachelor", interests: [], skills: [],
    goal: "", custom_goal: "", languages: ["uz"], experience_level: "beginner",
  });
  const set = <K extends keyof OnboardingInput>(k: K, v: OnboardingInput[K]) => setD((x) => ({ ...x, [k]: v }));
  const toggle = (k: "interests" | "skills" | "languages", v: string) =>
    setD((x) => ({ ...x, [k]: (x[k] as string[]).includes(v) ? (x[k] as string[]).filter((y) => y !== v) : [...(x[k] as string[]), v] }));

  const valid = [
    d.full_name.trim().length >= 2 && d.city.trim().length >= 2,
    d.interests.length > 0, true, d.goal !== "" && (d.goal !== "custom" || (d.custom_goal ?? "").trim().length > 2),
    d.languages.length > 0, true,
  ][step];

  const finish = () => start(async () => {
    const r = await completeOnboarding(d);
    if (!r.ok) {
      show(r);
      if (r.demo) router.push("/dashboard");
    }
  });

  return (
    <div className="min-h-dvh bg-canvas">
      <div className="mx-auto flex max-w-2xl flex-col px-5 py-6 sm:py-10">
        <div className="flex items-center justify-between"><Logo />
          <div className="flex items-center gap-3"><span className="text-sm text-ink-muted">{step + 1} / {STEPS.length}</span>
            <button type="button" disabled={pending} onClick={() => start(async () => { const r = await skipOnboarding(); if (!r.ok) { show(r); if (r.demo) router.push("/dashboard"); } })}
              className="rounded-lg px-2.5 py-1.5 text-sm font-medium text-ink-muted hover:bg-white hover:text-ink">Keyinroq</button></div></div>
        <Progress value={((step + 1) / STEPS.length) * 100} className="mt-6 h-1.5" />
        {demo && <p className="mt-4 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">Demo rejim: javoblar saqlanmaydi, oxirida demo dashboard ochiladi.</p>}

        <div key={step} className="card mt-6 animate-fade-up p-6 sm:p-8">
          <p className="eyebrow">{STEPS[step]}</p>
          {step === 0 && (
            <div className="mt-2 space-y-5">
              <h1 className="text-2xl font-semibold tracking-tight">Keling, tanishamiz</h1>
              <Field label="To'liq ism" htmlFor="fn"><input id="fn" className="input" value={d.full_name} onChange={(e) => set("full_name", e.target.value)} /></Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Yosh oralig'i" htmlFor="age" hint="Aniq tug'ilgan sana so'ralmaydi va ko'rsatilmaydi">
                  <select id="age" className="input" value={d.age_range} onChange={(e) => set("age_range", e.target.value as OnboardingInput["age_range"])}>
                    {["14-17", "18-21", "22-25", "26-30", "30+"].map((a) => <option key={a}>{a}</option>)}
                  </select></Field>
                <Field label="Shahar" htmlFor="city"><input id="city" className="input" placeholder="Masalan, Toshkent" value={d.city} onChange={(e) => set("city", e.target.value)} /></Field>
              </div>
              <Field label="Ta'lim darajasi" htmlFor="edu">
                <select id="edu" className="input" value={d.education_level} onChange={(e) => set("education_level", e.target.value as OnboardingInput["education_level"])}>
                  <option value="school">Maktab o'quvchisi</option><option value="graduate">Maktab bitiruvchisi</option>
                  <option value="bachelor">Bakalavr</option><option value="master">Magistr</option><option value="phd">PhD</option>
                  <option value="professional">Ishlayapman</option><option value="other">Boshqa</option>
                </select></Field>
              <p className="text-xs text-ink-faint">Profil rasmini keyinroq Sozlamalarda qo'shishingiz mumkin. Profilingiz sukut bo'yicha yopiq.</p>
            </div>
          )}
          {step === 1 && (
            <div className="mt-2">
              <h1 className="text-2xl font-semibold tracking-tight">Sizni nima qiziqtiradi?</h1>
              <p className="mt-1 text-ink-muted">Tavsiyalar shunga qarab tanlanadi.</p>
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {INTERESTS.map(({ k, l, i: I }) => {
                  const on = d.interests.includes(k);
                  return (
                    <button key={k} type="button" onClick={() => toggle("interests", k)} aria-pressed={on}
                      className={cn("relative flex flex-col items-start gap-3 rounded-2xl border p-4 text-left text-sm font-medium transition",
                        on ? "border-brand-600 bg-brand-50 text-brand-800" : "border-line bg-white hover:border-line-strong")}>
                      <I className="h-5 w-5" />{l}
                      {on && <Check className="absolute right-3 top-3 h-4 w-4 text-brand-700" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          {step === 2 && (
            <div className="mt-2">
              <h1 className="text-2xl font-semibold tracking-tight">Qaysi ko'nikmalaringiz bor?</h1>
              <p className="mt-1 text-ink-muted">Hozirgi bilimingizni belgilang — keyin o'zgartirsa bo'ladi.</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {[...SKILLS, ...d.skills.filter((s) => !SKILLS.includes(s))].map((s) => (
                  <button key={s} type="button" onClick={() => toggle("skills", s)} className={cn("chip", d.skills.includes(s) && "chip-active")}>{s}</button>
                ))}
              </div>
              <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); const v = custom.trim(); if (v && !d.skills.includes(v)) toggle("skills", v); setCustom(""); }}>
                <input className="input h-10" placeholder="Boshqa ko'nikma qo'shish" value={custom} onChange={(e) => setCustom(e.target.value)} maxLength={60} />
                <Button variant="secondary" size="sm" className="h-10" type="submit"><Plus className="h-4 w-4" /></Button>
              </form>
            </div>
          )}
          {step === 3 && (
            <div className="mt-2">
              <h1 className="text-2xl font-semibold tracking-tight">Nimaga erishmoqchisiz?</h1>
              <p className="mt-1 text-ink-muted">Shu asosda FUTUREMAP yo'l xaritangiz tuziladi.</p>
              <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
                {[...GOALS, { key: "custom", title: "O'z maqsadim", icon: "" }].map((g) => (
                  <button key={g.key} type="button" onClick={() => set("goal", g.key)} aria-pressed={d.goal === g.key}
                    className={cn("flex h-12 items-center justify-between rounded-xl border px-4 text-left text-sm font-medium transition",
                      d.goal === g.key ? "border-brand-600 bg-brand-50 text-brand-800" : "border-line hover:border-line-strong")}>
                    {g.title}{d.goal === g.key && <Check className="h-4 w-4" />}
                  </button>
                ))}
              </div>
              {d.goal === "custom" && <input className="input mt-3" placeholder="Maqsadingizni yozing" value={d.custom_goal} onChange={(e) => set("custom_goal", e.target.value)} maxLength={140} />}
            </div>
          )}
          {step === 4 && (
            <div className="mt-2">
              <h1 className="text-2xl font-semibold tracking-tight">Qaysi tillarni bilasiz?</h1>
              <div className="mt-6 flex flex-wrap gap-2">
                {LANGS.map(([k, l]) => <button key={k} type="button" onClick={() => toggle("languages", k)} className={cn("chip", d.languages.includes(k) && "chip-active")}>{l}</button>)}
              </div>
            </div>
          )}
          {step === 5 && (
            <div className="mt-2">
              <h1 className="text-2xl font-semibold tracking-tight">Tajribangiz qanday?</h1>
              <div className="mt-6 grid gap-3">
                {([["beginner", "Endi boshlayapman", "Asoslarni o'rganyapman"], ["intermediate", "Biroz tajribam bor", "Bir nechta loyiha qilganman"],
                  ["advanced", "Tajribaliman", "Real loyihalarda ishlaganman"]] as const).map(([k, a, b]) => (
                  <button key={k} type="button" onClick={() => set("experience_level", k)}
                    className={cn("rounded-2xl border p-4 text-left transition", d.experience_level === k ? "border-brand-600 bg-brand-50" : "border-line hover:border-line-strong")}>
                    <p className="font-semibold">{a}</p><p className="text-sm text-ink-muted">{b}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8 flex items-center justify-between border-t border-line pt-5">
            <Button variant="ghost" onClick={() => setStep((s) => s - 1)} disabled={step === 0}><ArrowLeft className="h-4 w-4" />Orqaga</Button>
            {step < STEPS.length - 1
              ? <Button onClick={() => setStep((s) => s + 1)} disabled={!valid}>Davom etish<ArrowRight className="h-4 w-4" /></Button>
              : <Button onClick={finish} loading={pending}>Dashboardni yaratish<Check className="h-4 w-4" /></Button>}
          </div>
        </div>
      </div>
    </div>
  );
}
