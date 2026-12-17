"use client";
import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bug, HelpCircle, Link2, Loader2, MessageCircle, Rocket, Send, Sparkles, Star, Trash2, Trophy, UserCheck, UserPlus, BookOpen } from "lucide-react";
import { Avatar, Button } from "@/components/ui";
import { useActionToast } from "@/components/ui/toast";
import { ActionForm, FieldError } from "@/components/shared/action-form";
import { ReportButton } from "@/features/community/report-button";
import { cn, safeUrl, timeAgo } from "@/lib/utils";
import { addFeedComment, createFeedPost, deleteFeedPost, loadComments, toggleFollow, toggleStar } from "./actions";
import type { FeedComment, FeedPost } from "@/lib/data/people";

export function FollowButton({ userId, initial, size = "sm" }: { userId: string; initial: boolean; size?: "sm" | "md" }) {
  const [on, setOn] = React.useState(initial);
  const [pending, start] = React.useTransition();
  const show = useActionToast(); const router = useRouter();
  return (
    <Button size={size} variant={on ? "secondary" : "primary"} disabled={pending}
      onClick={() => { const v = !on; setOn(v); start(async () => { if (!show(await toggleFollow(userId, v))) setOn(!v); else router.refresh(); }); }}>
      {on ? <UserCheck className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}{on ? "Kuzatyapsiz" : "Kuzatish"}
    </Button>
  );
}

export function StarButton({ type, id, initial, count, disabled, label, size = "sm" }: {
  type: "user" | "post" | "project"; id: string; initial: boolean; count: number; disabled?: boolean; label?: string; size?: "sm" | "md";
}) {
  const [on, setOn] = React.useState(initial);
  const [n, setN] = React.useState(count);
  const [pending, start] = React.useTransition();
  const show = useActionToast();
  return (
    <button type="button" disabled={disabled || pending} aria-pressed={on} title={disabled ? "O'zingizga yulduz bera olmaysiz" : on ? "Yulduzni qaytarish" : "Yulduz berish"}
      onClick={() => { const v = !on; setOn(v); setN((x) => x + (v ? 1 : -1)); start(async () => { if (!show(await toggleStar(type, id, v))) { setOn(!v); setN((x) => x + (v ? -1 : 1)); } }); }}
      className={cn("inline-flex items-center gap-1.5 rounded-xl border font-semibold transition disabled:cursor-default",
        size === "md" ? "h-10 px-4 text-sm" : "h-8 px-2.5 text-[13px]",
        on ? "border-amber-300 bg-amber-50 text-amber-700" : "border-line bg-white text-ink-soft hover:border-amber-300 hover:text-amber-700", disabled && "opacity-70 hover:border-line hover:text-ink-soft")}>
      <Star className={cn(size === "md" ? "h-4 w-4" : "h-3.5 w-3.5", on && "fill-amber-400 text-amber-500", on && !pending && "animate-[pop_.3s_ease-out]")} />
      {label && <span>{label}</span>}<span className="tabular-nums">{n}</span>
    </button>
  );
}

export const POST_KINDS: Record<string, { label: string; icon: React.ElementType; tone: string }> = {
  update: { label: "Kundalik", icon: Sparkles, tone: "bg-slate-100 text-slate-700" },
  win: { label: "Yutuq", icon: Trophy, tone: "bg-amber-50 text-amber-700" },
  finding: { label: "Topilma", icon: Bug, tone: "bg-rose-50 text-rose-700" },
  project: { label: "Loyiha", icon: Rocket, tone: "bg-brand-50 text-brand-700" },
  question: { label: "Savol", icon: HelpCircle, tone: "bg-sky-50 text-sky-700" },
  resource: { label: "Foydali resurs", icon: BookOpen, tone: "bg-violet-50 text-violet-700" },
};

export function PostComposer({ name, avatar }: { name: string; avatar: string | null }) {
  const [kind, setKind] = React.useState("update");
  const [showLink, setShowLink] = React.useState(false);
  return (
    <div className="card p-4 sm:p-5">
      <ActionForm action={createFeedPost} submitLabel="Joylash" className="space-y-3" resetOnSuccess
        footer={<button type="button" onClick={() => setShowLink((s) => !s)} className="mr-auto inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted hover:text-ink"><Link2 className="h-4 w-4" />Havola</button>}>
        <div className="flex gap-3">
          <Avatar name={name} src={avatar} size={40} />
          <div className="min-w-0 flex-1">
            <textarea name="body" rows={3} maxLength={2000} className="w-full resize-none border-0 bg-transparent p-1 text-[15px] placeholder:text-ink-faint focus:outline-none focus:ring-0"
              placeholder="Bugun nima qildingiz? Yutuq, topilma, savol yoki foydali resursni ulashing…" />
            <FieldError name="body" />
          </div>
        </div>
        {kind === "finding" && (
          <div className="rounded-xl bg-amber-50 px-3 py-2.5 text-[13px] leading-relaxed text-amber-900 ring-1 ring-inset ring-amber-200">
            <b>Xavfsiz ulashing.</b> Tuzatilmagan zaiflik, real sayt yoki IP manzil, parol, token va shaxsiy ma'lumotlarni yozmang.
            Avval tizim egasiga xabar bering va tuzatilgandan keyin ulashing. CTF, o'z labingiz yoki ommaviy CVE haqida yozish mumkin.
          </div>
        )}
        {showLink && <><input name="link_url" className="input h-10 text-sm" placeholder="https://" /><FieldError name="link_url" /></>}
        <input type="hidden" name="kind" value={kind} />
        <div className="flex flex-wrap gap-1.5 border-t border-line pt-3">
          {Object.entries(POST_KINDS).map(([k, v]) => (
            <button key={k} type="button" onClick={() => setKind(k)}
              className={cn("inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition", kind === k ? v.tone + " ring-1 ring-inset ring-current/20" : "text-ink-muted hover:bg-canvas")}>
              <v.icon className="h-3.5 w-3.5" />{v.label}
            </button>
          ))}
        </div>
      </ActionForm>
    </div>
  );
}

export function PostCard({ p, defaultOpen }: { p: FeedPost; defaultOpen?: boolean }) {
  const K = POST_KINDS[p.kind] ?? POST_KINDS.update;
  const [open, setOpen] = React.useState(!!defaultOpen);
  const [comments, setComments] = React.useState<FeedComment[] | null>(null);
  const [text, setText] = React.useState("");
  const [count, setCount] = React.useState(p.comment_count);
  const [gone, setGone] = React.useState(false);
  const [pending, start] = React.useTransition();
  const show = useActionToast();
  React.useEffect(() => { if (open && comments === null) loadComments(p.id).then(setComments); }, [open, comments, p.id]);
  if (gone) return null;
  const link = safeUrl(p.link_url);
  return (
    <article className="card p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <Link href={`/u/${p.author.id}`}><Avatar name={p.author.full_name} src={p.author.avatar_url} size={40} /></Link>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <Link href={`/u/${p.author.id}`} className="font-semibold hover:underline">{p.author.full_name}</Link>
            <span className="inline-flex items-center gap-0.5 text-xs font-medium text-amber-600"><Star className="h-3 w-3 fill-amber-400 text-amber-500" />{p.author.star_count}</span>
            <span className="text-xs text-ink-faint">· {timeAgo(p.created_at)}</span>
          </div>
          {p.author.headline && <p className="truncate text-xs text-ink-muted">{p.author.headline}</p>}
        </div>
        <span className={cn("inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold", K.tone)}><K.icon className="h-3 w-3" />{K.label}</span>
      </div>
      <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-ink">{p.body}</p>
      {link && <a href={link} target="_blank" rel="noopener noreferrer nofollow" className="mt-3 flex items-center gap-2 rounded-xl border border-line bg-canvas px-3 py-2.5 text-sm text-ink-soft hover:border-line-strong"><Link2 className="h-4 w-4 shrink-0" /><span className="truncate">{new URL(link).hostname}{new URL(link).pathname !== "/" && new URL(link).pathname}</span></a>}
      <div className="mt-4 flex items-center gap-2">
        <StarButton type="post" id={p.id} initial={p.starred} count={p.star_count} disabled={p.mine} />
        <button onClick={() => setOpen((o) => !o)} className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-line px-2.5 text-[13px] font-semibold text-ink-soft hover:border-line-strong"><MessageCircle className="h-3.5 w-3.5" />{count}</button>
        <div className="ml-auto flex items-center gap-1">
          {p.mine ? <button disabled={pending} onClick={() => { if (confirm("Post o'chirilsinmi?")) start(async () => { if (show(await deleteFeedPost(p.id))) setGone(true); }); }}
            className="rounded-lg p-1.5 text-ink-faint hover:bg-rose-50 hover:text-rose-600" aria-label="O'chirish"><Trash2 className="h-4 w-4" /></button>
            : <ReportButton targetType="feed_post" targetId={p.id} />}
        </div>
      </div>
      {open && (
        <div className="mt-4 space-y-3 border-t border-line pt-4">
          {comments === null ? <Loader2 className="h-4 w-4 animate-spin text-ink-faint" /> : comments.map((c) => (
            <div key={c.id} className="flex gap-2.5">
              <Link href={`/u/${c.author.id}`}><Avatar name={c.author.full_name} src={c.author.avatar_url} size={28} /></Link>
              <div className="min-w-0 rounded-2xl rounded-tl-md bg-canvas px-3 py-2"><p className="text-xs font-semibold">{c.author.full_name} <span className="font-normal text-ink-faint">· {timeAgo(c.created_at)}</span></p><p className="text-sm text-ink-soft">{c.body}</p></div>
            </div>
          ))}
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); const b = text.trim(); if (!b) return;
            start(async () => { const r = await addFeedComment(p.id, b); if (show(r)) { setText(""); setCount((n) => n + 1); setComments(await loadComments(p.id)); } }); }}>
            <input value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} placeholder="Izoh yozing…" className="input h-10 text-sm" />
            <Button size="sm" className="h-10" disabled={pending || !text.trim()} aria-label="Yuborish"><Send className="h-4 w-4" /></Button>
          </form>
        </div>
      )}
    </article>
  );
}
