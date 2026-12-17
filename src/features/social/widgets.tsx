import Link from "next/link";
import { ArrowUpRight, Star } from "lucide-react";
import { Avatar } from "@/components/ui";
import { FollowButton } from "./client";
import { levelOf, type Person } from "@/lib/data/people";
import type { NewsItem } from "@/lib/news";
import { cn, timeAgo } from "@/lib/utils";

export function LevelBadge({ stars, className }: { stars: number; className?: string }) {
  const l = levelOf(stars);
  return <span className={cn("inline-flex items-center rounded-md px-1.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset", l.tone, className)}>{l.name}</span>;
}

export function PersonRow({ p }: { p: Person }) {
  return (
    <div className="flex items-center gap-3">
      <Link href={`/u/${p.id}`}><Avatar name={p.full_name} src={p.avatar_url} size={40} /></Link>
      <div className="min-w-0 flex-1">
        <Link href={`/u/${p.id}`} className="block truncate text-sm font-semibold hover:underline">{p.full_name}</Link>
        <p className="flex items-center gap-1 truncate text-xs text-ink-muted"><Star className="h-3 w-3 fill-amber-400 text-amber-500" />{p.star_count} · {p.headline ?? "NEXTGEN a'zosi"}</p>
      </div>
      <FollowButton userId={p.id} initial={!!p.isFollowing} />
    </div>
  );
}

export function NewsList({ items, compact }: { items: NewsItem[]; compact?: boolean }) {
  if (!items.length) return <p className="text-sm text-ink-muted">Yangiliklarni hozir yuklab bo'lmadi. Birozdan keyin qayta urinib ko'ring.</p>;
  return (
    <ul className={cn(compact ? "space-y-3.5" : "divide-y divide-line")}>
      {items.map((n) => (
        <li key={n.id} className={compact ? "" : "py-4 first:pt-0"}>
          <a href={n.url} target="_blank" rel="noopener noreferrer nofollow" className="group block">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
              {n.source}{n.published && <span className="font-normal normal-case tracking-normal">· {timeAgo(n.published)}</span>}
            </p>
            <p className={cn("mt-1 font-medium leading-snug group-hover:text-brand-700", compact ? "line-clamp-2 text-sm" : "text-[16px]")}>
              {n.title}<ArrowUpRight className="ml-0.5 inline h-3.5 w-3.5 text-ink-faint" />
            </p>
            {!compact && n.summary && <p className="mt-1.5 line-clamp-2 text-sm text-ink-muted">{n.summary}</p>}
          </a>
        </li>
      ))}
    </ul>
  );
}
