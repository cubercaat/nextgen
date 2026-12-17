import { ArrowUpRight, Award, FlaskConical, GitFork, Globe, Pin, Sparkles, Star } from "lucide-react";
import { Avatar } from "@/components/ui";
import { GithubIcon, LinkedinIcon, TelegramIcon } from "@/components/shared/brand-icons";
import { LANG_COLORS } from "@/lib/lang-colors";
import { coverStyle } from "@/lib/portfolio-covers";
import { LEVEL_LABEL } from "@/lib/i18n/labels";
import { cn } from "@/lib/utils";
import type { PortfolioProject, PortfolioView } from "@/lib/data/portfolio";

const LANG_NAMES: Record<string, string> = { uz: "O'zbek", ru: "Русский", en: "English", tr: "Türkçe", de: "Deutsch", ko: "한국어" };
const SOURCE: Record<PortfolioProject["source"], string> = { github: "GitHub", manual: "Loyiha", proofit: "PROOFIT", openlab: "OPENLAB" };

const ago = (iso: string | null) => {
  if (!iso) return null;
  const d = Math.floor((Date.now() - new Date(iso).getTime()) / 864e5);
  return d < 1 ? "bugun" : d < 30 ? `${d} kun oldin` : d < 365 ? `${Math.floor(d / 30)} oy oldin` : `${Math.floor(d / 365)} yil oldin`;
};

export function PortfolioHero({ p, actions, coverAction, avatarAction }: {
  p: PortfolioView; actions?: React.ReactNode; coverAction?: React.ReactNode; avatarAction?: React.ReactNode;
}) {
  const links = [
    p.github_username && { href: `https://github.com/${p.github_username}`, label: p.github_username, icon: <GithubIcon /> },
    p.links.website && { href: p.links.website, label: new URL(p.links.website).hostname.replace(/^www\./, ""), icon: <Globe className="h-4 w-4" /> },
    p.links.telegram && { href: `https://t.me/${p.links.telegram}`, label: `@${p.links.telegram}`, icon: <TelegramIcon /> },
    p.links.linkedin && { href: p.links.linkedin, label: "LinkedIn", icon: <LinkedinIcon /> },
  ].filter(Boolean) as { href: string; label: string; icon: React.ReactNode }[];

  return (
    <section className="overflow-hidden rounded-[28px] border border-line bg-white shadow-card">
      <div className="relative h-40 sm:h-56 lg:h-64" style={coverStyle(p.cover_url)}>
        <div className="absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent" />
        {coverAction && <div className="absolute right-3 top-3 sm:right-4 sm:top-4">{coverAction}</div>}
      </div>
      <div className="relative px-5 pb-6 sm:px-8 sm:pb-8">
        <div className="-mt-14 flex flex-col gap-4 sm:-mt-16 sm:flex-row sm:items-end sm:justify-between">
          <div className="relative w-fit">
            <div className="rounded-full bg-white p-1.5 shadow-lift">
              <Avatar name={p.name || "?"} src={p.avatar_url} size={116} className="!h-[100px] !w-[100px] text-3xl sm:!h-[116px] sm:!w-[116px]" />
            </div>
            {avatarAction && <div className="absolute bottom-1 right-1">{avatarAction}</div>}
          </div>
          {actions && <div className="flex flex-wrap gap-2 sm:pb-1">{actions}</div>}
        </div>
        <h1 className="mt-4 text-[26px] font-semibold tracking-tight sm:text-[32px]">{p.name}</h1>
        {p.headline && <p className="mt-1 text-[15px] text-ink-muted sm:text-base">{p.headline}</p>}
        {links.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {links.map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer nofollow"
                className="inline-flex h-9 items-center gap-2 rounded-full border border-line bg-white px-3.5 text-sm font-medium text-ink-soft transition hover:border-ink/20 hover:text-ink">
                {l.icon}{l.label}
              </a>
            ))}
          </div>
        )}
        <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-4">
          <Metric label="Loyihalar" value={p.stats.projects} />
          <Metric label="GitHub yulduzlari" value={p.stats.stars} icon={<Star className="h-4 w-4 text-amber-500" />} />
          <Metric label="O'rtacha baho" value={p.stats.avgScore ?? "—"} icon={<Award className="h-4 w-4 text-brand-600" />} />
          <div className="bg-white p-4">
            <p className="text-xs text-ink-muted">Asosiy tillar</p>
            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
              {p.stats.topLanguages.length ? p.stats.topLanguages.map((l) => (
                <span key={l.name} className="inline-flex items-center gap-1.5 text-sm font-medium">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: LANG_COLORS[l.name] ?? "#98A2B3" }} />{l.name}
                </span>
              )) : <span className="text-sm text-ink-faint">—</span>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Metric({ label, value, icon }: { label: string; value: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <div className="bg-white p-4">
      <p className="text-xs text-ink-muted">{label}</p>
      <p className="mt-1.5 flex items-center gap-1.5 text-2xl font-semibold tracking-tight">{icon}{value}</p>
    </div>
  );
}

export function ProjectCard({ x, manage, star }: { x: PortfolioProject; manage?: React.ReactNode; star?: React.ReactNode }) {
  const color = (x.language && LANG_COLORS[x.language]) || "#087F67";
  const main = x.homepage_url || x.repo_url || x.evidence;
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition duration-300 hover:-translate-y-1 hover:border-ink/15 hover:shadow-lift">
      <div className="relative h-36 overflow-hidden">
        {x.cover_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={x.cover_url} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
        ) : (
          <div className="relative h-full w-full" style={{ background: `radial-gradient(120% 120% at 100% 0%, ${color}55 0%, transparent 55%), radial-gradient(90% 100% at 0% 100%, ${color}33 0%, transparent 60%), #0B1220` }}>
            <div className="absolute inset-0 opacity-[0.12] [background-image:linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] [background-size:22px_22px]" />
            <div className="absolute bottom-4 left-5 right-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/50">
                {x.source === "github" ? "repository" : x.source === "openlab" ? "research" : x.source === "proofit" ? "challenge" : "project"}
              </p>
              <p className="mt-1 truncate font-mono text-lg font-semibold text-white">{x.title}</p>
            </div>
            <div className="absolute right-4 top-4 text-white/70">
              {x.source === "github" ? <GithubIcon className="h-5 w-5" /> : x.source === "openlab" ? <FlaskConical className="h-5 w-5" /> : x.source === "proofit" ? <Award className="h-5 w-5" /> : <Sparkles className="h-5 w-5" />}
            </div>
          </div>
        )}
        {x.featured && <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-ink shadow-card"><Pin className="h-3 w-3" />Asosiy</span>}
        {manage && <div className="absolute right-3 top-3 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">{manage}</div>}
      </div>
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-[15px] font-semibold leading-snug">{x.title}</h3>
          {x.score !== null && <span className="shrink-0 rounded-lg bg-brand-50 px-2 py-0.5 text-sm font-semibold text-brand-700">{x.score}</span>}
        </div>
        {x.description && <p className="mt-1.5 line-clamp-2 text-sm text-ink-muted">{x.description}</p>}
        {x.topics.length > 0 && <div className="mt-3 flex flex-wrap gap-1.5">{x.topics.slice(0, 4).map((t) => <span key={t} className="rounded-md bg-canvas px-2 py-0.5 text-[11px] font-medium text-ink-soft">{t}</span>)}</div>}
        <div className="mt-auto flex items-center gap-4 pt-4 text-xs text-ink-muted">
          {x.language && <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />{x.language}</span>}
          {x.source === "github" && <span className="inline-flex items-center gap-1"><Star className="h-3.5 w-3.5" />{x.stars}</span>}
          {x.source === "github" && x.forks > 0 && <span className="inline-flex items-center gap-1"><GitFork className="h-3.5 w-3.5" />{x.forks}</span>}
          {x.source !== "github" && <span>{SOURCE[x.source]}</span>}
          {x.updated_at && <span className="ml-auto">{ago(x.updated_at)}</span>}
        </div>
        {(x.repo_url || x.homepage_url || x.evidence || star || x.ng_stars > 0) && (
          <div className="mt-4 flex items-center gap-2 border-t border-line pt-4">
            {x.homepage_url && <a href={x.homepage_url} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-ink px-3 text-xs font-semibold text-white hover:bg-ink/85">Demo<ArrowUpRight className="h-3.5 w-3.5" /></a>}
            {x.repo_url && <a href={x.repo_url} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line px-3 text-xs font-semibold text-ink-soft hover:border-ink/20"><GithubIcon className="h-3.5 w-3.5" />Kod</a>}
            {!x.homepage_url && !x.repo_url && main && <a href={main} target={main.startsWith("/") ? undefined : "_blank"} rel="noopener noreferrer nofollow" className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line px-3 text-xs font-semibold text-ink-soft hover:border-ink/20">Ko'rish<ArrowUpRight className="h-3.5 w-3.5" /></a>}
            <div className="ml-auto">{star ?? (x.ng_stars > 0 && <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600" title="NEXTGEN yulduzlari"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />{x.ng_stars}</span>)}</div>
          </div>
        )}
      </div>
    </article>
  );
}

export function PortfolioDetails({ p, projectsSlot, manage, star }: {
  p: PortfolioView; projectsSlot?: React.ReactNode; manage?: (x: PortfolioProject) => React.ReactNode; star?: (x: PortfolioProject) => React.ReactNode;
}) {
  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[300px_1fr]">
      <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        {p.bio && <div className="rounded-2xl border border-line bg-white p-5"><p className="eyebrow">Men haqimda</p><p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-ink-soft">{p.bio}</p></div>}
        {p.skills.length > 0 && (
          <div className="rounded-2xl border border-line bg-white p-5"><p className="eyebrow">Ko'nikmalar</p>
            <div className="mt-3 flex flex-wrap gap-1.5">{p.skills.map((s) => (
              <span key={s.skill} title={LEVEL_LABEL[s.level as keyof typeof LEVEL_LABEL]} className="rounded-lg border border-line bg-canvas px-2.5 py-1 text-[13px] font-medium text-ink-soft">{s.skill}</span>))}</div>
          </div>
        )}
        {p.languages.length > 0 && (
          <div className="rounded-2xl border border-line bg-white p-5"><p className="eyebrow">Tillar</p>
            <p className="mt-3 text-[15px] text-ink-soft">{p.languages.map((l) => LANG_NAMES[l] ?? l).join(" · ")}</p></div>
        )}
      </aside>
      <div>
        <div className="mb-4 flex items-end justify-between gap-3"><h2 className="text-lg font-semibold">Loyihalar</h2>{projectsSlot}</div>
        {p.projects.length ? (
          <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">{p.projects.map((x, i) => <ProjectCard key={x.id ?? `${x.source}-${i}`} x={x} manage={x.id && manage ? manage(x) : undefined} star={x.id && star ? star(x) : undefined} />)}</div>
        ) : (
          <div className={cn("rounded-2xl border border-dashed border-line-strong bg-white/60 px-6 py-14 text-center")}>
            <p className="font-medium">Hali loyiha yo'q</p>
            <p className="mt-1 text-sm text-ink-muted">GitHub'ni ulang yoki loyihani qo'lda qo'shing.</p>
          </div>
        )}
      </div>
    </div>
  );
}
