"use client";
import * as React from "react";
import Papa from "papaparse";

export function CsvPreview({ csv, max = 50 }: { csv: string; max?: number }) {
  const parsed = React.useMemo(() => Papa.parse<string[]>(csv.trim(), { skipEmptyLines: true }), [csv]);
  const [head, ...rows] = parsed.data;
  if (!head) return <p className="text-sm text-ink-muted">Ko'rib chiqish uchun ma'lumot yo'q.</p>;
  return (
    <div className="overflow-x-auto rounded-xl border border-line">
      <table className="w-full text-sm">
        <thead className="bg-canvas"><tr>{head.map((h) => <th key={h} className="whitespace-nowrap px-3 py-2 text-left font-semibold text-ink-soft">{h}</th>)}</tr></thead>
        <tbody className="divide-y divide-line">{rows.slice(0, max).map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} className="whitespace-nowrap px-3 py-2 tabular-nums text-ink-soft">{c}</td>)}</tr>)}</tbody>
      </table>
      {rows.length > max && <p className="border-t border-line px-3 py-2 text-xs text-ink-muted">Birinchi {max} qator ko'rsatildi ({rows.length} dan)</p>}
    </div>
  );
}
