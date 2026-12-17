"use client";
import * as React from "react";
import Papa from "papaparse";
import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis,
} from "recharts";
import { AlertTriangle, BarChart3, CheckCircle2, Download, FileUp, ImageDown, LineChart as LineIcon, PieChart as PieIcon, ScatterChart as ScatterIcon, Table2 } from "lucide-react";
import { Button } from "@/components/ui";
import { cn } from "@/lib/utils";

type Row = Record<string, string>;
type Kind = "bar" | "line" | "pie" | "scatter";
const COLORS = ["#087F67", "#3DB592", "#0EA5E9", "#F59E0B", "#8B5CF6", "#F43F5E", "#64748B", "#14B8A6"];
const MAX_ROWS = 5000;

const num = (v: string | undefined) => { if (v === undefined) return NaN; const n = Number(String(v).replace(/\s/g, "").replace(",", ".")); return v.trim() === "" ? NaN : n; };

function stats(values: number[]) {
  const v = values.filter((x) => Number.isFinite(x)).sort((a, b) => a - b);
  if (!v.length) return null;
  const mean = v.reduce((a, b) => a + b, 0) / v.length;
  const median = v.length % 2 ? v[(v.length - 1) / 2] : (v[v.length / 2 - 1] + v[v.length / 2]) / 2;
  const sd = Math.sqrt(v.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(1, v.length - 1));
  return { n: v.length, mean, median, min: v[0], max: v[v.length - 1], sd };
}
function pearson(a: number[], b: number[]) {
  const pairs = a.map((x, i) => [x, b[i]]).filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y));
  if (pairs.length < 3) return null;
  const mx = pairs.reduce((s, p) => s + p[0], 0) / pairs.length, my = pairs.reduce((s, p) => s + p[1], 0) / pairs.length;
  let n = 0, dx = 0, dy = 0;
  pairs.forEach(([x, y]) => { n += (x - mx) * (y - my); dx += (x - mx) ** 2; dy += (y - my) ** 2; });
  return dx && dy ? n / Math.sqrt(dx * dy) : null;
}
const fmt = (x: number) => (Math.abs(x) >= 1000 ? x.toFixed(0) : x.toFixed(2).replace(/\.?0+$/, ""));

export function VizLab({ initialCsv, sourceLabel }: { initialCsv?: string; sourceLabel?: string }) {
  const [csv, setCsv] = React.useState(initialCsv ?? "");
  const [source, setSource] = React.useState(sourceLabel ?? "");
  const [kind, setKind] = React.useState<Kind>("bar");
  const [x, setX] = React.useState("");
  const [ys, setYs] = React.useState<string[]>([]);
  const [title, setTitle] = React.useState("Mening grafigim");
  const chartRef = React.useRef<HTMLDivElement>(null);

  const parsed = React.useMemo(() => {
    if (!csv.trim()) return null;
    const r = Papa.parse<Row>(csv.trim(), { header: true, skipEmptyLines: true, transformHeader: (h) => h.trim() });
    const fields = (r.meta.fields ?? []).filter(Boolean);
    const issues: string[] = [];
    if (fields.length < 2) issues.push("Kamida 2 ustun kerak (birinchi qator — sarlavhalar).");
    if (new Set(fields).size !== fields.length) issues.push("Ustun nomlari takrorlanmasligi kerak.");
    const bad = r.errors.filter((e) => e.type === "FieldMismatch").length;
    if (bad) issues.push(`${bad} ta qatorda ustunlar soni mos emas — ular o'tkazib yuborildi.`);
    let rows = r.data.filter((row, i) => !r.errors.some((e) => e.row === i && e.type === "FieldMismatch"));
    if (rows.length > MAX_ROWS) { issues.push(`Faqat birinchi ${MAX_ROWS} qator ishlatiladi.`); rows = rows.slice(0, MAX_ROWS); }
    const numeric = fields.filter((f) => { const vals = rows.map((row) => row[f]).filter((v) => v !== undefined && v.trim() !== ""); return vals.length > 0 && vals.filter((v) => Number.isFinite(num(v))).length / vals.length >= 0.9; });
    const missing = fields.map((f) => ({ f, n: rows.filter((row) => !row[f] || !row[f].trim()).length })).filter((m) => m.n);
    if (missing.length) issues.push(`Bo'sh qiymatlar: ${missing.map((m) => `${m.f} (${m.n})`).join(", ")}.`);
    return { fields, rows, numeric, issues, fatal: fields.length < 2 || rows.length === 0 };
  }, [csv]);

  React.useEffect(() => {
    if (!parsed || parsed.fatal) return;
    const cat = parsed.fields.find((f) => !parsed.numeric.includes(f)) ?? parsed.fields[0];
    setX(cat); setYs(parsed.numeric.filter((f) => f !== cat).slice(0, 2));
  }, [parsed]);

  const data = React.useMemo(() => parsed?.rows.map((r) => ({ ...r, ...Object.fromEntries(parsed.numeric.map((f) => [f, num(r[f])])) })) ?? [], [parsed]);
  const summary = React.useMemo(() => parsed?.numeric.map((f) => ({ f, s: stats(data.map((d) => d[f] as unknown as number)) })) ?? [], [parsed, data]);
  const corr = kind === "scatter" && ys[0] && parsed?.numeric.includes(x) ? pearson(data.map((d) => d[x] as unknown as number), data.map((d) => d[ys[0]] as unknown as number)) : null;

  const onFile = (f: File | undefined) => {
    if (!f) return;
    if (!/\.csv$/i.test(f.name) || f.size > 5 * 1024 * 1024) { alert("Faqat .csv fayl, 5 MB gacha"); return; }
    f.text().then((t) => { setCsv(t); setSource(f.name); });
  };

  const exportPng = async () => {
    const svg = chartRef.current?.querySelector("svg.recharts-surface") as SVGSVGElement | null;
    if (!svg) return;
    const clone = svg.cloneNode(true) as SVGSVGElement;
    const { width, height } = svg.getBoundingClientRect();
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg"); clone.setAttribute("width", String(width)); clone.setAttribute("height", String(height));
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)], { type: "image/svg+xml" }));
    const img = new Image(); img.src = url; await img.decode();
    const pad = 32, scale = 2, c = document.createElement("canvas");
    c.width = (width + pad * 2) * scale; c.height = (height + pad * 2 + 40) * scale;
    const ctx = c.getContext("2d")!; ctx.scale(scale, scale); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = "#111827"; ctx.font = "600 16px system-ui"; ctx.fillText(title, pad, pad + 4);
    ctx.drawImage(img, pad, pad + 20, width, height);
    ctx.fillStyle = "#98A2B3"; ctx.font = "11px system-ui"; ctx.fillText(`Manba: ${source || "foydalanuvchi ma'lumoti"} · NEXTGEN OPENLAB`, pad, height + pad + 44);
    URL.revokeObjectURL(url);
    const a = document.createElement("a"); a.href = c.toDataURL("image/png"); a.download = `${title.replace(/[^\w-]+/g, "_")}.png`; a.click();
  };

  const exportReport = () => {
    const lines = [`# ${title}`, "", `Manba: ${source || "foydalanuvchi ma'lumoti"}`, `Qatorlar: ${parsed?.rows.length ?? 0}`, "",
      "## Statistik xulosa", "", "| Ustun | n | O'rtacha | Mediana | Min | Max | Std |", "|---|---|---|---|---|---|---|",
      ...summary.filter((s) => s.s).map(({ f, s }) => `| ${f} | ${s!.n} | ${fmt(s!.mean)} | ${fmt(s!.median)} | ${fmt(s!.min)} | ${fmt(s!.max)} | ${fmt(s!.sd)} |`),
      ...(corr !== null ? ["", `Pearson korrelyatsiyasi (${x} ~ ${ys[0]}): r = ${corr.toFixed(3)}. Korrelyatsiya sababiy bog'liqlikni anglatmaydi.`] : []),
      ...(parsed?.issues.length ? ["", "## Ma'lumot sifati", ...parsed.issues.map((i) => `- ${i}`)] : [])];
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/markdown" })); a.download = "hisobot.md"; a.click();
  };

  const Kbtn = ({ k, icon: I, label }: { k: Kind; icon: React.ElementType; label: string }) => (
    <button onClick={() => setKind(k)} className={cn("flex flex-1 flex-col items-center gap-1 rounded-xl border p-2.5 text-xs font-medium", kind === k ? "border-brand-600 bg-brand-50 text-brand-800" : "border-line text-ink-muted hover:border-line-strong")}>
      <I className="h-5 w-5" />{label}</button>);

  return (
    <div className="grid gap-5 xl:grid-cols-[340px_1fr]">
      <div className="space-y-4">
        <div className="card p-5">
          <p className="font-semibold">1. Ma'lumot</p>
          <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-line-strong bg-canvas p-4 text-sm font-medium text-ink-soft hover:border-brand-400">
            <FileUp className="h-4 w-4" />CSV fayl tanlash<input type="file" accept=".csv,text/csv" className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} /></label>
          <textarea value={csv} onChange={(e) => { setCsv(e.target.value); setSource("qo'lda kiritilgan"); }} rows={6} spellCheck={false}
            placeholder={"yoki shu yerga joylang:\noy,qiymat\nYan,12\nFev,18"} className="textarea mt-3 font-mono text-xs" />
          {parsed && (
            <div className="mt-3 space-y-1.5 text-xs">
              {parsed.fatal ? <p className="flex gap-1.5 text-rose-600"><AlertTriangle className="h-4 w-4 shrink-0" />Ma'lumotni o'qib bo'lmadi.</p>
                : <p className="flex gap-1.5 text-brand-700"><CheckCircle2 className="h-4 w-4 shrink-0" />{parsed.rows.length} qator · {parsed.fields.length} ustun · {parsed.numeric.length} sonli</p>}
              {parsed.issues.map((i) => <p key={i} className="flex gap-1.5 text-amber-700"><AlertTriangle className="h-4 w-4 shrink-0" />{i}</p>)}
            </div>
          )}
        </div>
        {parsed && !parsed.fatal && (
          <div className="card space-y-4 p-5">
            <p className="font-semibold">2. Grafik</p>
            <div className="flex gap-2"><Kbtn k="bar" icon={BarChart3} label="Ustun" /><Kbtn k="line" icon={LineIcon} label="Chiziq" /><Kbtn k="pie" icon={PieIcon} label="Doira" /><Kbtn k="scatter" icon={ScatterIcon} label="Nuqta" /></div>
            <label className="block text-sm"><span className="mb-1 block text-xs font-medium text-ink-muted">{kind === "scatter" ? "X o'qi (sonli)" : kind === "pie" ? "Bo'laklar nomi" : "X o'qi"}</span>
              <select className="input h-10" value={x} onChange={(e) => setX(e.target.value)}>{(kind === "scatter" ? parsed.numeric : parsed.fields).map((f) => <option key={f}>{f}</option>)}</select></label>
            <div><span className="mb-1.5 block text-xs font-medium text-ink-muted">{kind === "pie" || kind === "scatter" ? "Qiymat (bitta)" : "Qiymatlar"}</span>
              <div className="flex flex-wrap gap-1.5">{parsed.numeric.filter((f) => f !== x).map((f) => (
                <button key={f} onClick={() => setYs((s) => kind === "pie" || kind === "scatter" ? [f] : s.includes(f) ? s.filter((y) => y !== f) : [...s, f])}
                  className={cn("chip h-8 text-xs", ys.includes(f) && "chip-active")}>{f}</button>))}</div>
              {!parsed.numeric.length && <p className="text-xs text-rose-600">Sonli ustun topilmadi.</p>}</div>
            <label className="block text-sm"><span className="mb-1 block text-xs font-medium text-ink-muted">Sarlavha</span><input className="input h-10" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} /></label>
          </div>
        )}
      </div>

      <div className="space-y-5">
        <div className="card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3.5">
            <div><p className="font-semibold">{title}</p><p className="text-xs text-ink-muted">Manba: {source || "—"}</p></div>
            <div className="flex gap-2"><Button size="sm" variant="secondary" onClick={exportPng} disabled={!ys.length}><ImageDown className="h-4 w-4" />PNG</Button>
              <Button size="sm" variant="secondary" onClick={exportReport} disabled={!parsed || parsed.fatal}><Download className="h-4 w-4" />Hisobot</Button></div>
          </div>
          <div ref={chartRef} className="lab-grid h-[380px] p-4">
            {!parsed || parsed.fatal || !ys.length ? (
              <div className="grid h-full place-items-center text-center text-sm text-ink-muted"><div><BarChart3 className="mx-auto mb-2 h-8 w-8 text-ink-faint" />CSV yuklang va qiymat ustunini tanlang</div></div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                {kind === "bar" ? (
                  <BarChart data={data}><CartesianGrid strokeDasharray="3 3" stroke="#E8EBEF" vertical={false} /><XAxis dataKey={x} tick={{ fontSize: 12, fill: "#667085" }} /><YAxis tick={{ fontSize: 12, fill: "#667085" }} /><Tooltip /><Legend />
                    {ys.map((y, i) => <Bar key={y} dataKey={y} fill={COLORS[i % COLORS.length]} radius={[5, 5, 0, 0]} />)}</BarChart>
                ) : kind === "line" ? (
                  <LineChart data={data}><CartesianGrid strokeDasharray="3 3" stroke="#E8EBEF" vertical={false} /><XAxis dataKey={x} tick={{ fontSize: 12, fill: "#667085" }} /><YAxis tick={{ fontSize: 12, fill: "#667085" }} /><Tooltip /><Legend />
                    {ys.map((y, i) => <Line key={y} dataKey={y} stroke={COLORS[i % COLORS.length]} strokeWidth={2.5} dot={{ r: 3 }} />)}</LineChart>
                ) : kind === "pie" ? (
                  <PieChart><Tooltip /><Legend /><Pie data={data.filter((d) => Number(d[ys[0]]) > 0)} dataKey={ys[0]} nameKey={x} innerRadius="45%" outerRadius="80%" paddingAngle={2}>
                    {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie></PieChart>
                ) : (
                  <ScatterChart><CartesianGrid strokeDasharray="3 3" stroke="#E8EBEF" /><XAxis type="number" dataKey={x} name={x} tick={{ fontSize: 12, fill: "#667085" }} /><YAxis type="number" dataKey={ys[0]} name={ys[0]} tick={{ fontSize: 12, fill: "#667085" }} /><Tooltip cursor={{ strokeDasharray: "3 3" }} />
                    <Scatter data={data} fill="#087F67" /></ScatterChart>
                )}
              </ResponsiveContainer>
            )}
          </div>
          {corr !== null && <p className="border-t border-line px-5 py-3 text-sm text-ink-soft">Pearson r = <b>{corr.toFixed(3)}</b> <span className="text-ink-muted">· korrelyatsiya sababiy bog'liqlikni isbotlamaydi</span></p>}
        </div>

        {parsed && !parsed.fatal && (
          <>
            <div className="card overflow-hidden">
              <p className="border-b border-line px-5 py-3.5 font-semibold">Statistik xulosa</p>
              <div className="overflow-x-auto"><table className="w-full text-sm">
                <thead className="bg-canvas text-left text-xs text-ink-muted"><tr>{["Ustun", "n", "O'rtacha", "Mediana", "Min", "Max", "Std"].map((h) => <th key={h} className="px-4 py-2 font-medium">{h}</th>)}</tr></thead>
                <tbody className="divide-y divide-line tabular-nums">{summary.map(({ f, s }) => s && (
                  <tr key={f}><td className="px-4 py-2 font-medium">{f}</td><td className="px-4 py-2">{s.n}</td><td className="px-4 py-2">{fmt(s.mean)}</td><td className="px-4 py-2">{fmt(s.median)}</td><td className="px-4 py-2">{fmt(s.min)}</td><td className="px-4 py-2">{fmt(s.max)}</td><td className="px-4 py-2">{fmt(s.sd)}</td></tr>))}</tbody>
              </table></div>
            </div>
            <div className="card overflow-hidden">
              <p className="flex items-center gap-2 border-b border-line px-5 py-3.5 font-semibold"><Table2 className="h-4 w-4" />Jadval <span className="text-xs font-normal text-ink-muted">({Math.min(100, parsed.rows.length)} / {parsed.rows.length})</span></p>
              <div className="max-h-80 overflow-auto"><table className="w-full text-sm">
                <thead className="sticky top-0 bg-canvas text-left text-xs text-ink-muted"><tr>{parsed.fields.map((f) => <th key={f} className="whitespace-nowrap px-4 py-2 font-medium">{f}</th>)}</tr></thead>
                <tbody className="divide-y divide-line">{parsed.rows.slice(0, 100).map((r, i) => <tr key={i}>{parsed.fields.map((f) => <td key={f} className="whitespace-nowrap px-4 py-2 tabular-nums">{r[f]}</td>)}</tr>)}</tbody>
              </table></div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
