"use client";
import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutGrid, Compass, Trophy, Map, Lightbulb, FlaskConical, FolderKanban, Bookmark, MessageSquare, Bell,
  Settings, LifeBuoy, LogOut, ChevronsLeft, Search, ShieldCheck, Menu, X, Globe, ChevronDown, Rss, Newspaper, UserSearch,
} from "lucide-react";
import { Logo, LogoMark } from "./logo";
import { Avatar } from "@/components/ui";
import { cn } from "@/lib/utils";
import { signOut } from "@/features/auth/actions";
import { setLocale } from "@/features/account/locale-actions";
import type { Dict } from "@/lib/i18n/dictionaries";
import type { Locale, Profile } from "@/types";

type Item = { href: string; label: string; icon: React.ElementType; badge?: number; accent?: boolean };

export function AppShell({ children, profile, t, locale, unread, demo }: {
  children: React.ReactNode; profile: Profile; t: Dict; locale: Locale; unread: number; demo: boolean;
}) {
  const path = usePathname();
  const [collapsed, setCollapsed] = React.useState(false);
  const [sheet, setSheet] = React.useState(false);
  const [moreOpen, setMoreOpen] = React.useState(false);

  React.useEffect(() => {
    try { setCollapsed(localStorage.getItem("ng_sidebar") === "1"); } catch { /* storage unavailable */ }
  }, []);
  React.useEffect(() => setSheet(false), [path]);
  const toggle = () => setCollapsed((c) => { try { localStorage.setItem("ng_sidebar", c ? "0" : "1"); } catch {} return !c; });

  // Simple, plain-language navigation: 5 core items, 3 "grow" items, the rest folded under "Ko'proq".
  const main: Item[] = [
    { href: "/dashboard", label: t.nav.overview, icon: LayoutGrid },
    { href: "/opportunities", label: t.nav.opportunities, icon: Compass },
    { href: "/feed", label: "Lenta", icon: Rss },
    { href: "/people", label: "Odamlar", icon: UserSearch },
    { href: "/portfolio", label: t.nav.portfolio, icon: FolderKanban },
  ];
  const grow: Item[] = [
    { href: "/futuremap", label: "Yo'l xaritasi", icon: Map },
    { href: "/proofit", label: "Topshiriqlar", icon: Trophy },
    { href: "/news", label: "Yangiliklar", icon: Newspaper },
  ];
  const more: Item[] = [
    { href: "/ideas", label: "G'oyalar va jamoa", icon: Lightbulb },
    { href: "/openlab", label: "Tadqiqot · beta", icon: FlaskConical },
    { href: "/saved", label: t.nav.saved, icon: Bookmark },
    { href: "/messages", label: t.nav.messages, icon: MessageSquare },
    { href: "/notifications", label: t.nav.notifications, icon: Bell, badge: unread },
    { href: "/settings", label: t.nav.settings, icon: Settings },
  ];
  const you = more;
  if (profile.role === "admin" || profile.role === "moderator") you.push({ href: "/admin", label: t.nav.admin, icon: ShieldCheck });

  const active = (href: string) => path === href || path.startsWith(href + "/");

  const NavLink = ({ item, compact }: { item: Item; compact?: boolean }) => (
    <Link href={item.href} title={compact ? item.label : undefined}
      className={cn("group relative flex h-9 items-center gap-3 rounded-xl px-3 text-[14px] font-medium transition-colors",
        active(item.href) ? "bg-brand-50 text-brand-800" : "text-ink-muted hover:bg-canvas hover:text-ink",
        compact && "justify-center px-0")}>
      {active(item.href) && <span className="absolute -left-3 top-2 h-6 w-1 rounded-r-full bg-brand-600" />}
      <item.icon className={cn("h-[18px] w-[18px] shrink-0", active(item.href) ? "text-brand-700" : "text-ink-faint group-hover:text-ink-soft")} />
      {!compact && <span className="truncate">{item.label}</span>}
      {!!item.badge && (compact
        ? <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500" />
        : <span className="ml-auto rounded-full bg-rose-500 px-1.5 text-[11px] font-semibold leading-5 text-white">{item.badge}</span>)}
    </Link>
  );

  const Section = ({ title, items, compact }: { title: string; items: Item[]; compact?: boolean }) => (
    <div className="space-y-0.5">
      {!compact ? <p className="eyebrow px-3 pb-1.5 pt-3">{title}</p> : <div className="mx-3 my-3 h-px bg-line" />}
      {items.map((i) => <NavLink key={i.href} item={i} compact={compact} />)}
    </div>
  );

  return (
    <div className="min-h-dvh">
      {/* Desktop sidebar */}
      <aside className={cn("fixed bottom-0 left-0 top-0 z-40 hidden flex-col border-r border-line bg-white transition-[width] duration-300 lg:flex",
        collapsed ? "w-[76px]" : "w-[264px]")}>
        <div className={cn("flex h-16 shrink-0 items-center justify-between px-5", collapsed && "justify-center px-0")}>
          {collapsed ? <button onClick={toggle} aria-label="Sidebarni ochish"><LogoMark /></button> : <><Logo href="/dashboard" />
            <button onClick={toggle} className="grid h-8 w-8 place-items-center rounded-lg text-ink-faint hover:bg-canvas hover:text-ink" aria-label="Sidebarni yig'ish"><ChevronsLeft className="h-4 w-4" /></button></>}
        </div>
        <nav className="flex-1 overflow-y-auto px-3 pb-4">
          <Section title={t.nav.sectionMain} items={main} compact={collapsed} />
          <Section title="O'sish" items={grow} compact={collapsed} />
          {collapsed ? <Section title="" items={more} compact /> : (
            <div className="pt-3">
              <button onClick={() => setMoreOpen((o) => !o)} className="flex w-full items-center justify-between px-3 pb-1.5 text-left">
                <span className="eyebrow">Ko'proq</span><ChevronDown className={cn("h-3.5 w-3.5 text-ink-faint transition", moreOpen && "rotate-180")} />
              </button>
              {(moreOpen || more.some((i) => active(i.href))) && <div className="space-y-0.5">{more.map((i) => <NavLink key={i.href} item={i} />)}</div>}
            </div>
          )}
        </nav>
        <div className="shrink-0 space-y-0.5 border-t border-line p-3">
          <NavLink item={{ href: "/help", label: t.nav.help, icon: LifeBuoy }} compact={collapsed} />
          <Link href="/settings" className={cn("flex items-center gap-3 rounded-xl p-2 hover:bg-canvas", collapsed && "justify-center")}>
            <Avatar name={profile.full_name || "?"} src={profile.avatar_url} size={34} />
            {!collapsed && <div className="min-w-0"><p className="truncate text-sm font-semibold">{profile.full_name}</p>
              <p className="truncate text-xs text-ink-muted">{profile.headline ?? profile.role}</p></div>}
          </Link>
          <form action={signOut}>
            <button className={cn("flex h-10 w-full items-center gap-3 rounded-xl px-3 text-[14px] font-medium text-ink-muted hover:bg-rose-50 hover:text-rose-700", collapsed && "justify-center px-0")}>
              <LogOut className="h-[18px] w-[18px]" />{!collapsed && t.nav.logout}
            </button>
          </form>
        </div>
      </aside>

      <div className={cn("transition-[padding] duration-300", collapsed ? "lg:pl-[76px]" : "lg:pl-[264px]")}>
        {demo && (
          <div className="relative z-50 bg-amber-50 px-4 py-2 text-center text-[13px] text-amber-800 ring-1 ring-amber-200">
            <b>Demo rejim.</b> Supabase ulanmagan — barcha ma'lumotlar namunaviy, o'zgarishlar saqlanmaydi.
          </div>
        )}
        <Topbar t={t} locale={locale} profile={profile} unread={unread} onMenu={() => setSheet(true)} />
        <main className="mx-auto w-full max-w-[1320px] px-4 pb-28 pt-5 sm:px-6 lg:px-8 lg:pb-12 lg:pt-8">{children}</main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        {[main[0], main[1], main[2], main[4]].map((i) => (
          <Link key={i.href} href={i.href} className={cn("flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium",
            active(i.href) ? "text-brand-700" : "text-ink-muted")}>
            <i.icon className="h-5 w-5" /><span className="max-w-[72px] truncate">{i.label}</span>
          </Link>
        ))}
        <button onClick={() => setSheet(true)} className="flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium text-ink-muted">
          <Menu className="h-5 w-5" />{t.nav.more}
        </button>
      </nav>

      {/* Mobile sheet */}
      {sheet && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal>
          <div className="absolute inset-0 bg-ink/30 backdrop-blur-[2px]" onClick={() => setSheet(false)} />
          <div className="absolute inset-x-0 bottom-0 max-h-[85dvh] animate-fade-up overflow-y-auto rounded-t-3xl bg-white p-4 pb-[calc(env(safe-area-inset-bottom)+16px)]">
            <div className="mb-2 flex items-center justify-between px-2">
              <div className="flex items-center gap-3"><Avatar name={profile.full_name} src={profile.avatar_url} size={36} />
                <div><p className="text-sm font-semibold">{profile.full_name}</p><p className="text-xs text-ink-muted">{profile.headline}</p></div></div>
              <button onClick={() => setSheet(false)} className="rounded-xl p-2 hover:bg-canvas" aria-label="Yopish"><X className="h-5 w-5" /></button>
            </div>
            <div className="grid grid-cols-1 gap-0.5">
              <Section title={t.nav.sectionMain} items={[main[3]]} />
              <Section title="O'sish" items={grow} />
              <Section title="Ko'proq" items={[...you, { href: "/help", label: t.nav.help, icon: LifeBuoy }]} />
            </div>
            <form action={signOut} className="mt-3 border-t border-line pt-3">
              <button className="flex h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-medium text-rose-700 hover:bg-rose-50"><LogOut className="h-[18px] w-[18px]" />{t.nav.logout}</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function Topbar({ t, locale, profile, unread, onMenu }: { t: Dict; locale: Locale; profile: Profile; unread: number; onMenu: () => void }) {
  const router = useRouter();
  const [q, setQ] = React.useState("");
  const [, start] = React.useTransition();
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1320px] items-center gap-3 px-4 sm:px-6 lg:px-8">
        <div className="lg:hidden"><Logo href="/dashboard" compact /></div>
        <form className="relative flex-1 lg:max-w-[440px]" role="search"
          onSubmit={(e) => { e.preventDefault(); if (q.trim()) router.push(`/search?q=${encodeURIComponent(q.trim())}`); }}>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.common.search} aria-label={t.nav.search}
            className="h-10 w-full rounded-xl border border-line bg-canvas pl-10 pr-3 text-sm placeholder:text-ink-faint focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-brand-500/10" />
        </form>
        <div className="ml-auto flex items-center gap-1">
          <label className="relative hidden items-center sm:flex">
            <Globe className="pointer-events-none absolute left-2.5 h-4 w-4 text-ink-faint" />
            <select value={locale} onChange={(e) => start(() => setLocale(e.target.value))} aria-label="Til"
              className="h-10 appearance-none rounded-xl bg-transparent pl-8 pr-7 text-sm font-medium text-ink-soft hover:bg-canvas focus:outline-none">
              <option value="uz">O'zbek</option><option value="ru">Русский</option><option value="en">English</option>
            </select>
            <ChevronDown className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-ink-faint" />
          </label>
          <Link href="/messages" className="hidden h-10 w-10 place-items-center rounded-xl text-ink-muted hover:bg-canvas sm:grid" aria-label={t.nav.messages}>
            <MessageSquare className="h-[18px] w-[18px]" />
          </Link>
          <Link href="/notifications" className="relative grid h-10 w-10 place-items-center rounded-xl text-ink-muted hover:bg-canvas" aria-label={t.nav.notifications}>
            <Bell className="h-[18px] w-[18px]" />
            {unread > 0 && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />}
          </Link>
          <Link href="/settings" className="ml-1 hidden lg:block" aria-label={t.nav.profile}>
            <Avatar name={profile.full_name || "?"} src={profile.avatar_url} size={34} />
          </Link>
          <button onClick={onMenu} className="grid h-10 w-10 place-items-center rounded-xl text-ink-muted hover:bg-canvas lg:hidden" aria-label="Menyu"><Menu className="h-5 w-5" /></button>
        </div>
      </div>
    </header>
  );
}
