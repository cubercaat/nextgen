"use client";
import * as React from "react";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui";
import { useActionToast } from "@/components/ui/toast";
import { GOALS } from "@/lib/data/roadmap-templates";
import { cn } from "@/lib/utils";
import { newRoadmap } from "./actions";

export function GoalPicker({ aiAvailable, current }: { aiAvailable: boolean; current?: string }) {
  const [goal, setGoal] = React.useState(current ?? "");
  const [level, setLevel] = React.useState<"beginner" | "intermediate" | "advanced">("beginner");
  const [custom, setCustom] = React.useState("");
  const [pending, start] = React.useTransition();
  const show = useActionToast();
  return (
    <div className="space-y-5">
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {[...GOALS, { key: "custom", title: "O'z maqsadim" }].map((g) => (
          <button key={g.key} onClick={() => setGoal(g.key)} className={cn("h-11 rounded-xl border px-3.5 text-left text-sm font-medium", goal === g.key ? "border-brand-600 bg-brand-50 text-brand-800" : "border-line hover:border-line-strong")}>{g.title}</button>
        ))}
      </div>
      {goal === "custom" && <input className="input" placeholder="Masalan: Robototexnika bo'yicha tanlovda qatnashish" value={custom} onChange={(e) => setCustom(e.target.value)} maxLength={140} />}
      <div className="flex flex-wrap gap-2">
        {([["beginner", "Boshlang'ich"], ["intermediate", "O'rta"], ["advanced", "Yuqori"]] as const).map(([k, l]) =>
          <button key={k} onClick={() => setLevel(k)} className={cn("chip", level === k && "chip-active")}>{l}</button>)}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button disabled={!goal} loading={pending} onClick={() => start(async () => { show(await newRoadmap({ goal, level, custom, useAi: aiAvailable })); })}>
          {aiAvailable && <Sparkles className="h-4 w-4" />}Yo'l xaritasini yaratish</Button>
        <p className="text-xs text-ink-muted">{aiAvailable ? "AI kaliti sozlangan." : "AI kaliti sozlanmagan — ochiq qoidalar asosidagi generator ishlatiladi."} Joriy yo'l xaritasi arxivlanadi.</p>
      </div>
    </div>
  );
}
