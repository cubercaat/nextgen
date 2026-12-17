import Link from "next/link";
import { useId } from "react";
import { cn } from "@/lib/utils";

/** NEXTGEN mark: an "N" whose last stroke rises into an arrow — the next step up. */
export function LogoMark({ className }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 64 64" className={cn("h-8 w-8 shrink-0", className)} aria-hidden>
      <defs>
        <linearGradient id={`g${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#14A886" /><stop offset="1" stopColor="#05594A" /></linearGradient>
        <radialGradient id={`r${id}`} cx=".2" cy=".1" r="1"><stop offset="0" stopColor="#fff" stopOpacity=".22" /><stop offset=".6" stopColor="#fff" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill={`url(#g${id})`} />
      <rect width="64" height="64" rx="18" fill={`url(#r${id})`} />
      <path d="M18 46V19L42 45V23" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M35 25.5L42 18.5L49 25.5" fill="none" stroke="#9FEBCF" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ href = "/", compact = false }: { href?: string; compact?: boolean }) {
  return (
    <Link href={href} className="flex items-center gap-2.5" aria-label="NEXTGEN">
      <LogoMark />
      {!compact && (
        <span className="text-[18px] font-extrabold leading-none tracking-[-0.04em] text-ink">
          NEXT<span className="text-brand-600">GEN</span>
        </span>
      )}
    </Link>
  );
}
