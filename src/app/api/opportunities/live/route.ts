import { NextResponse } from "next/server";
import { getLiveOpps, sortLive } from "@/lib/live-opps";

export const revalidate = 3600;

/** Public JSON of live opportunities (titles, dates and links to the original pages only). */
export async function GET() {
  const items = sortLive(await getLiveOpps());
  const count = (k: "type" | "source") => items.reduce<Record<string, number>>((m, o) => ((m[o[k]] = (m[o[k]] ?? 0) + 1), m), {});
  return NextResponse.json({ count: items.length, byType: count("type"), bySource: count("source"), items: items.slice(0, 60) });
}
