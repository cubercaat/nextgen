"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const TABS = [["/openlab", "Umumiy"], ["/openlab/projects", "Loyihalar"], ["/openlab/data", "Open Data"], ["/openlab/map", "Xarita"],
  ["/openlab/lab", "Vizualizatsiya"], ["/openlab/publications", "Nashrlar"], ["/openlab/challenges", "Tanlovlar"], ["/openlab/mentors", "Mentorlar"]];

export function OpenLabNav() {
  const path = usePathname();
  return (
    <div className="-mx-4 mb-6 overflow-x-auto px-4 sm:mx-0 sm:px-0">
      <nav className="inline-flex min-w-max gap-1 rounded-2xl border border-line bg-white p-1">
        {TABS.map(([href, label]) => {
          const on = href === "/openlab" ? path === href : path.startsWith(href);
          return <Link key={href} href={href} className={cn("rounded-xl px-3.5 py-2 text-sm font-medium transition", on ? "bg-ink text-white" : "text-ink-muted hover:bg-canvas hover:text-ink")}>{label}</Link>;
        })}
      </nav>
    </div>
  );
}
