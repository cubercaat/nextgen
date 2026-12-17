import Link from "next/link";
import { BookOpen, Compass, FlaskConical, Lightbulb, MessageSquare, Search, Trophy, Users } from "lucide-react";
import { Card, EmptyState, PageHeader } from "@/components/ui";
import { requireViewer } from "@/lib/session";
import { listOpportunities } from "@/lib/data/opportunities";
import { listChallenges, listIdeas } from "@/lib/data/modules";
import { listPublications, listResearch } from "@/lib/data/openlab";
import { listFeed, searchPeople } from "@/lib/data/people";

export const metadata = { title: "Qidiruv" };
export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = ((await searchParams).q ?? "").trim().slice(0, 100);
  const { profile } = await requireViewer();
  if (!q) return <><PageHeader title="Qidiruv" /><EmptyState icon={<Search />} title="Qidiruv so'zini kiriting" body="Yuqoridagi qidiruv maydonidan foydalaning." /></>;
  const lc = q.toLowerCase();
  const [opps, chs, ideas, research, pubs, posts] = await Promise.all([
    listOpportunities({ q, includeExpired: true }, profile), listChallenges({ q }), listIdeas({ q }), listResearch({ q }), listPublications({ q }), listFeed({ mode: "all" }, profile.id)]);
  const people = await searchPeople(q, profile.id, 12);
  const groups = [
    { icon: Users, title: "Odamlar", items: people.map((p) => ({ href: `/u/${p.id}`, t: p.full_name, s: p.headline ?? "" })) },
    { icon: Compass, title: "Imkoniyatlar", items: opps.map((o) => ({ href: `/opportunities/${o.slug}`, t: o.title, s: o.organization_name })) },
    { icon: Trophy, title: "PROOFIT topshiriqlari", items: chs.map((c) => ({ href: `/proofit/${c.slug}`, t: c.title, s: c.skill_category })) },
    { icon: Lightbulb, title: "G'oya va loyihalar", items: ideas.map((i) => ({ href: `/ideas/${i.id}`, t: i.title, s: i.category })) },
    { icon: FlaskConical, title: "Tadqiqotlar", items: research.map((r) => ({ href: `/openlab/projects/${r.slug}`, t: r.title, s: r.owner_name })) },
    { icon: BookOpen, title: "Nashrlar", items: pubs.map((p) => ({ href: `/openlab/publications/${p.slug}`, t: p.title, s: p.authors.join(", ") })) },
    { icon: MessageSquare, title: "Lenta", items: posts.filter((p) => p.body.toLowerCase().includes(lc)).map((p) => ({ href: `/feed?post=${p.id}`, t: p.body.slice(0, 90), s: p.author.full_name })) },
  ].filter((g) => g.items.length);
  const total = groups.reduce((n, g) => n + g.items.length, 0);
  return (
    <>
      <PageHeader title={`“${q}”`} subtitle={`${total} ta natija`} />
      {groups.length ? <div className="space-y-5">{groups.map((g) => (
        <Card key={g.title}><p className="flex items-center gap-2 border-b border-line px-5 py-3.5 text-sm font-semibold"><g.icon className="h-4 w-4 text-brand-700" />{g.title} <span className="text-ink-faint">· {g.items.length}</span></p>
          <div className="divide-y divide-line">{g.items.slice(0, 6).map((i) => <Link key={i.href} href={i.href} className="block px-5 py-3 hover:bg-canvas"><p className="text-sm font-medium">{i.t}</p><p className="text-xs text-ink-muted">{i.s}</p></Link>)}</div></Card>))}</div>
        : <EmptyState icon={<Search />} title="Hech narsa topilmadi" body="Boshqa so'z bilan urinib ko'ring." />}
    </>
  );
}
