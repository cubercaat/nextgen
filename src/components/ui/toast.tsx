"use client";
import * as React from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ActionResult } from "@/types";

type Toast = { id: number; tone: "success" | "error" | "info"; text: string };
const Ctx = React.createContext<{ push: (t: Omit<Toast, "id">) => void }>({ push: () => {} });

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = React.useState<Toast[]>([]);
  const push = React.useCallback((t: Omit<Toast, "id">) => {
    const id = Date.now() + Math.random();
    setItems((x) => [...x, { ...t, id }]);
    setTimeout(() => setItems((x) => x.filter((i) => i.id !== id)), 4800);
  }, []);
  return (
    <Ctx.Provider value={{ push }}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-20 z-[100] flex flex-col items-center gap-2 px-4 lg:bottom-6 lg:items-end lg:pr-6" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} className={cn("pointer-events-auto flex w-full max-w-sm animate-fade-up items-start gap-3 rounded-2xl border bg-white p-3.5 pr-2 text-sm shadow-pop",
            t.tone === "error" ? "border-rose-200" : t.tone === "info" ? "border-amber-200" : "border-brand-200")}>
            {t.tone === "success" ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
              : t.tone === "error" ? <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
              : <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />}
            <p className="flex-1 text-ink-soft">{t.text}</p>
            <button onClick={() => setItems((x) => x.filter((i) => i.id !== t.id))} className="rounded-lg p-1 text-ink-faint hover:bg-canvas" aria-label="Yopish"><X className="h-4 w-4" /></button>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

export const useToast = () => React.useContext(Ctx);

/** Shows the truthful result of a server action — never a fake success. */
export function useActionToast() {
  const { push } = useToast();
  return React.useCallback(<T,>(r: ActionResult<T>, success?: string) => {
    if (r.ok) push({ tone: "success", text: r.message ?? success ?? "Saqlandi" });
    else push({ tone: r.demo ? "info" : "error", text: r.error });
    return r.ok;
  }, [push]);
}
