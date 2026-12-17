"use client";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function ActivityChart({ data }: { data: { day: string; value: number }[] }) {
  return (
    <div className="h-48 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 4, left: -28, bottom: 0 }}>
          <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: "#98A2B3", fontSize: 12 }} />
          <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: "#98A2B3", fontSize: 12 }} />
          <Tooltip cursor={{ fill: "#F0FAF6" }} formatter={(v) => [`${v} ta amal`, "Faollik"]}
            contentStyle={{ borderRadius: 12, border: "1px solid #E8EBEF", boxShadow: "0 8px 24px -8px rgba(16,24,40,.12)", fontSize: 13 }} />
          <Bar dataKey="value" fill="#087F67" radius={[6, 6, 6, 6]} maxBarSize={28} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
