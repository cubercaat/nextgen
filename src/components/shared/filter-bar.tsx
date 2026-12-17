"use client";
import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type FilterDef = { name: string; label: string; options: { value: string; label: string }[] };

/** URL-driven filters with debounced search — works with server-rendered lists. */
export function FilterBar({ placeholder, filters = [], chips, sort }: {
  placeholder: string; filters?: FilterDef[]; chips?: FilterDef; sort?: FilterDef;
}) {
  const router = useRouter(); const path = usePathname(); const sp = useSearchParams();
  const [q, setQ] = React.useState(sp.get("q") ?? "");
  const [open, setOpen] = React.useState(false);
  const [pending, start] = React.useTransition();

  const update = React.useCallback((patch: Record<string, string>) => {
    const next = new URLSearchParams(sp.toString());
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    start(() => router.replace(`${path}?${next.toString()}`, { scroll: false }));
  }, [sp, path, router]);

  React.useEffect(() => {
    if (q === (sp.get("q") ?? "")) return;
    const id = setTimeout(() => update({ q }), 300);
    return () => clearTimeout(id);
  }, [q]); // eslint-disable-line react-hooks/exhaustive-deps

  const activeCount = filters.filter((f) => sp.get(f.name)).length;

  return (
    <div className="mb-6 space-y-3">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className={cn("pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2", pending ? "animate-pulse text-brand-600" : "text-ink-faint")} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={placeholder} className="input pl-10" aria-label="Qidiruv" />
          {q && <button onClick={() => setQ("")} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-ink-faint hover:text-ink" aria-label="Tozalash"><X className="h-4 w-4" /></button>}
        </div>
        {filters.length > 0 && (
          <button onClick={() => setOpen((o) => !o)} className={cn("chip h-11 rounded-xl px-4", (open || activeCount > 0) && "border-brand-600 text-brand-700")} aria-expanded={open}>
            <SlidersHorizontal className="h-4 w-4" /><span className="hidden sm:inline">Filtrlar</span>
            {activeCount > 0 && <span className="rounded-full bg-brand-600 px-1.5 text-[11px] text-white">{activeCount}</span>}
          </button>
        )}
        {sort && (
          <select value={sp.get(sort.name) ?? ""} onChange={(e) => update({ [sort.name]: e.target.value })} className="input hidden w-auto pr-8 sm:block" aria-label={sort.label}>
            {sort.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        )}
      </div>
      {open && filters.length > 0 && (
        <div className="card grid animate-fade-up gap-4 p-4 sm:grid-cols-2 lg:grid-cols-4">
          {filters.map((f) => (
            <label key={f.name} className="space-y-1.5"><span className="text-xs font-medium text-ink-muted">{f.label}</span>
              <select className="input h-10" value={sp.get(f.name) ?? ""} onChange={(e) => update({ [f.name]: e.target.value })}>
                <option value="">Hammasi</option>{f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select></label>
          ))}
          {sort && (
            <label className="space-y-1.5 sm:hidden"><span className="text-xs font-medium text-ink-muted">{sort.label}</span>
              <select className="input h-10" value={sp.get(sort.name) ?? ""} onChange={(e) => update({ [sort.name]: e.target.value })}>
                {sort.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></label>
          )}
          <div className="flex items-end"><button onClick={() => update(Object.fromEntries(filters.map((f) => [f.name, ""])))} className="h-10 text-sm font-medium text-ink-muted hover:text-ink">Filtrlarni tozalash</button></div>
        </div>
      )}
      {chips && (
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          <button onClick={() => update({ [chips.name]: "" })} className={cn("chip shrink-0", !sp.get(chips.name) && "chip-active")}>Hammasi</button>
          {chips.options.map((o) => (
            <button key={o.value} onClick={() => update({ [chips.name]: sp.get(chips.name) === o.value ? "" : o.value })}
              className={cn("chip shrink-0", sp.get(chips.name) === o.value && "chip-active")}>{o.label}</button>
          ))}
        </div>
      )}
    </div>
  );
}
