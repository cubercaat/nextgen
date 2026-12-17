import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("h-8 w-8", className)} aria-hidden>
      <rect width="32" height="32" rx="9" fill="#087F67" />
      <path d="M9 22V10l7 8V10M23 10v12l-7-8" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx="23" cy="10" r="2.2" fill="#7FD4B8" />
    </svg>
  );
}

export function Logo({ href = "/", compact = false }: { href?: string; compact?: boolean }) {
  return (
    <Link href={href} className="flex items-center gap-2.5" aria-label="NEXTGEN">
      <LogoMark />
      {!compact && <span className="text-[17px] font-bold tracking-[-0.03em] text-ink">NEXTGEN</span>}
    </Link>
  );
}
