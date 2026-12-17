"use client";
import * as React from "react";
import Link from "next/link";
import "leaflet/dist/leaflet.css";
import { CircleMarker, MapContainer, TileLayer, Tooltip, ZoomControl, useMap } from "react-leaflet";
import { Info, MapPin, X } from "lucide-react";
import { REGIONS, RESEARCH_CATEGORIES, researchCategoryLabel } from "@/lib/i18n/labels";
import { cn } from "@/lib/utils";
import type { ResearchProject } from "@/types";

type Lite = Pick<ResearchProject, "id" | "slug" | "title" | "category" | "region_code" | "status" | "progress" | "members" | "is_demo">;

function FlyTo({ code }: { code: string | null }) {
  const map = useMap();
  React.useEffect(() => {
    const r = REGIONS.find((x) => x.code === code);
    if (r) map.flyTo([r.lat, r.lng], 7, { duration: 0.8 }); else map.flyTo([41.3, 64.6], 5.5, { duration: 0.8 });
  }, [code, map]);
  return null;
}

export default function ResearchMap({ projects, datasetsByRegion }: { projects: Lite[]; datasetsByRegion: Record<string, number> }) {
  const [cat, setCat] = React.useState<string>("");
  const [region, setRegion] = React.useState<string | null>(null);
  const visible = projects.filter((p) => p.region_code && (!cat || p.category === cat));
  const byRegion = REGIONS.map((r) => ({ ...r, items: visible.filter((p) => p.region_code === r.code) }));
  const max = Math.max(1, ...byRegion.map((r) => r.items.length));
  const sel = byRegion.find((r) => r.code === region);
  const usedCats = RESEARCH_CATEGORIES.filter((c) => projects.some((p) => p.category === c.key));

  return (
    <div className="relative isolate overflow-hidden rounded-3xl border border-line bg-white">
      <div className="h-[calc(100dvh-260px)] min-h-[480px] w-full">
        <MapContainer center={[41.3, 64.6]} zoom={5.5} zoomSnap={0.5} scrollWheelZoom zoomControl={false} className="h-full w-full" minZoom={5} maxBounds={[[35, 52], [47, 76]]}>
          <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> mualliflari &copy; <a href="https://carto.com/attributions">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png" />
          <FlyTo code={region} />
          <ZoomControl position="bottomright" />
          {byRegion.map((r) => (
            <CircleMarker key={r.code} center={[r.lat, r.lng]} radius={r.items.length ? 10 + (r.items.length / max) * 16 : 5}
              eventHandlers={{ click: () => setRegion(r.code) }}
              pathOptions={{ color: r.items.length ? "#087F67" : "#98A2B3", weight: region === r.code ? 3 : 1.5, fillColor: r.items.length ? "#12A383" : "#D0D5DD", fillOpacity: r.items.length ? 0.55 : 0.4 }}>
              <Tooltip direction="top" offset={[0, -6]}><b>{r.name}</b><br />{r.items.length} loyiha · {datasetsByRegion[r.code] ?? 0} dataset</Tooltip>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>

      {/* Floating filter panel */}
      <div className="absolute left-3 top-3 z-[500] w-[min(320px,calc(100%-24px))] rounded-2xl bg-white/95 p-4 shadow-pop ring-1 ring-line backdrop-blur">
        <p className="text-[15px] font-semibold">Tadqiqot xaritasi</p>
        <p className="mt-0.5 text-xs text-ink-muted">Loyihalar hududlar bo'yicha. Soha bo'yicha filtrlang.</p>
        <div className="mt-3 flex max-h-28 flex-wrap gap-1.5 overflow-y-auto">
          <button onClick={() => setCat("")} className={cn("rounded-lg px-2.5 py-1 text-xs font-medium ring-1", !cat ? "bg-brand-600 text-white ring-brand-600" : "bg-canvas text-ink-soft ring-line")}>Hammasi</button>
          {usedCats.map((c) => <button key={c.key} onClick={() => setCat(cat === c.key ? "" : c.key)}
            className={cn("rounded-lg px-2.5 py-1 text-xs font-medium ring-1", cat === c.key ? "bg-brand-600 text-white ring-brand-600" : "bg-canvas text-ink-soft ring-line")}>{c.label}</button>)}
        </div>
      </div>

      {/* Region panel */}
      {sel && (
        <div className="absolute bottom-14 right-3 top-3 z-[500] flex w-[min(340px,calc(100%-24px))] flex-col rounded-2xl bg-white shadow-pop ring-1 ring-line">
          <div className="flex items-start justify-between border-b border-line p-4">
            <div><p className="flex items-center gap-1.5 font-semibold"><MapPin className="h-4 w-4 text-brand-700" />{sel.name}</p>
              <p className="text-xs text-ink-muted">{sel.items.length} loyiha · {datasetsByRegion[sel.code] ?? 0} dataset</p></div>
            <button onClick={() => setRegion(null)} className="rounded-lg p-1.5 hover:bg-canvas" aria-label="Yopish"><X className="h-4 w-4" /></button>
          </div>
          <div className="flex-1 space-y-2 overflow-y-auto p-3">
            {sel.items.length ? sel.items.map((p) => (
              <Link key={p.id} href={`/openlab/projects/${p.slug}`} className="block rounded-xl border border-line p-3 hover:border-brand-300 hover:bg-brand-50/40">
                <p className="text-[11px] font-medium text-brand-700">{researchCategoryLabel(p.category)}{p.is_demo && " · demo"}</p>
                <p className="mt-0.5 text-sm font-medium leading-snug">{p.title}</p>
                <div className="mt-2 h-1 rounded-full bg-slate-100"><div className="h-1 rounded-full bg-brand-600" style={{ width: `${p.progress}%` }} /></div>
              </Link>
            )) : <p className="p-2 text-sm text-ink-muted">Bu hududda {cat ? "ushbu sohada " : ""}hali loyiha yo'q.</p>}
          </div>
          <Link href={`/openlab/projects?region=${sel.code}`} className="border-t border-line p-3 text-center text-sm font-semibold text-brand-700 hover:bg-canvas">Ro'yxatda ko'rish</Link>
        </div>
      )}

      <p className="absolute bottom-3 left-3 z-[500] flex max-w-[calc(100%-24px)] items-center gap-1.5 rounded-lg bg-white/90 px-2.5 py-1.5 text-[11px] text-ink-muted ring-1 ring-line">
        <Info className="h-3.5 w-3.5 shrink-0" />Belgilar viloyat markazida turadi — aniq tadqiqot joyini bildirmaydi.</p>
    </div>
  );
}
