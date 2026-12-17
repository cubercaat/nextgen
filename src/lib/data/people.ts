import "server-only";
import { isDemoMode } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { DEMO_USER_ID, demoProfile } from "@/lib/demo/data";

export interface Person {
  id: string; username: string | null; full_name: string; avatar_url: string | null; headline: string | null; cover_url: string | null;
  star_count: number; follower_count: number; following_count: number; isFollowing?: boolean; hasStarred?: boolean;
}
export interface FeedPost {
  id: string; kind: string; body: string; link_url: string | null; image_url: string | null; star_count: number; comment_count: number;
  created_at: string; author: Pick<Person, "id" | "full_name" | "avatar_url" | "headline" | "star_count">; starred: boolean; mine: boolean;
}
export interface FeedComment { id: string; body: string; created_at: string; author: { id: string; full_name: string; avatar_url: string | null }; mine: boolean }

/** Reputation level from received stars — shown as a small badge. */
export function levelOf(stars: number) {
  if (stars >= 150) return { name: "Ekspert", tone: "bg-violet-50 text-violet-700 ring-violet-200" };
  if (stars >= 50) return { name: "Tajribali", tone: "bg-sky-50 text-sky-700 ring-sky-200" };
  if (stars >= 20) return { name: "Ishonchli", tone: "bg-brand-50 text-brand-700 ring-brand-200" };
  if (stars >= 5) return { name: "Faol", tone: "bg-amber-50 text-amber-700 ring-amber-200" };
  return { name: "Yangi", tone: "bg-slate-100 text-slate-600 ring-slate-200" };
}

const PCOLS = "id, username, full_name, avatar_url, headline, cover_url, star_count, follower_count, following_count";
const ago = (h: number) => new Date(Date.now() - h * 36e5).toISOString();

const demoPeople: Person[] = [
  { id: "u5", username: "kamola", full_name: "Kamola (demo)", avatar_url: null, headline: "Data analyst · OPENLAB", cover_url: null, star_count: 64, follower_count: 120, following_count: 40 },
  { id: "u6", username: "bekzod", full_name: "Bekzod (demo)", avatar_url: null, headline: "NLP · o'zbek tili korpusi", cover_url: "preset:aurora", star_count: 41, follower_count: 88, following_count: 12 },
  { id: "u2", username: "malika", full_name: "Malika (demo)", avatar_url: null, headline: "Product · MahallaTutor asoschisi", cover_url: "preset:dusk", star_count: 23, follower_count: 51, following_count: 30 },
  { id: "u3", username: "jasur", full_name: "Jasur (demo)", avatar_url: null, headline: "IoT · SuvSanoq", cover_url: "preset:ocean", star_count: 9, follower_count: 17, following_count: 22 },
];
const demoPosts: FeedPost[] = [
  { id: "fp1", kind: "finding", body: "Bugun bir saytda reflected XSS topdim va egasiga mas'uliyat bilan xabar berdim. Xulosa: har doim chiqishni escape qiling 🙂", link_url: null, image_url: null, star_count: 18, comment_count: 4, created_at: ago(2), author: { id: "u6", full_name: "Bekzod (demo)", avatar_url: null, headline: "NLP · o'zbek tili korpusi", star_count: 41 }, starred: true, mine: false },
  { id: "fp2", kind: "win", body: "Havo sifati tahlilining birinchi versiyasi tayyor — 12 oylik ma'lumotda mavsumiylik aniq ko'rinyapti.", link_url: "https://nextgen-eight-chi.vercel.app/openlab", image_url: null, star_count: 26, comment_count: 7, created_at: ago(6), author: { id: "u5", full_name: "Kamola (demo)", avatar_url: null, headline: "Data analyst · OPENLAB", star_count: 64 }, starred: false, mine: false },
  { id: "fp3", kind: "question", body: "React Native'da offline rejim uchun qaysi yechimni tavsiya qilasizlar?", link_url: null, image_url: null, star_count: 3, comment_count: 9, created_at: ago(20), author: { id: "u2", full_name: "Malika (demo)", avatar_url: null, headline: "Product · MahallaTutor asoschisi", star_count: 23 }, starred: false, mine: false },
];

export async function searchPeople(q: string, viewerId: string, limit = 30): Promise<Person[]> {
  if (isDemoMode()) return demoPeople.filter((p) => !q || (p.full_name + p.headline + p.username).toLowerCase().includes(q.toLowerCase())).map((p) => ({ ...p, isFollowing: p.id === "u5" }));
  const supabase = await createClient();
  let query = supabase.from("public_profiles").select(PCOLS).eq("discoverable", true).neq("id", viewerId).order("star_count", { ascending: false }).limit(limit);
  const term = q.trim().replace(/[%,()]/g, " ").slice(0, 60);
  if (term) query = query.or(`full_name.ilike.%${term}%,username.ilike.%${term}%,headline.ilike.%${term}%`);
  const [{ data }, { data: f }] = await Promise.all([query, supabase.from("follows").select("following_id").eq("follower_id", viewerId)]);
  const following = new Set((f ?? []).map((x) => x.following_id));
  return ((data ?? []) as Person[]).map((p) => ({ ...p, isFollowing: following.has(p.id) }));
}

export async function suggestPeople(viewerId: string, limit = 4) {
  return (await searchPeople("", viewerId, 30)).filter((p) => !p.isFollowing).slice(0, limit);
}

export async function getPerson(id: string, viewerId: string): Promise<(Person & { portfolioSlug: string | null }) | null> {
  if (isDemoMode()) {
    const p = id === DEMO_USER_ID ? { id, username: demoProfile.username, full_name: demoProfile.full_name, avatar_url: null, headline: demoProfile.headline, cover_url: null, star_count: 12, follower_count: 34, following_count: 21 } : demoPeople.find((x) => x.id === id);
    return p ? { ...p, isFollowing: p.id === "u5", hasStarred: p.id === "u6", portfolioSlug: id === DEMO_USER_ID ? "sardor-demo" : null } : null;
  }
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const supabase = await createClient();
  const [{ data: p }, { data: f }, { data: s }, { data: pf }] = await Promise.all([
    supabase.from("public_profiles").select(PCOLS + ", discoverable").eq("id", id).maybeSingle(),
    supabase.from("follows").select("following_id").eq("follower_id", viewerId).eq("following_id", id).maybeSingle(),
    supabase.from("stars").select("target_id").eq("giver_id", viewerId).eq("target_type", "user").eq("target_id", id).maybeSingle(),
    supabase.from("portfolios").select("slug, is_public").eq("user_id", id).maybeSingle(),
  ]);
  if (!p) return null;
  const person = p as unknown as Person & { discoverable: boolean };
  if (!person.discoverable && id !== viewerId && !f) return null;
  return { ...person, isFollowing: !!f, hasStarred: !!s, portfolioSlug: pf?.is_public ? pf.slug : null };
}

export async function listFeed(opts: { mode?: "following" | "all"; authorId?: string; postId?: string }, viewerId: string): Promise<FeedPost[]> {
  if (isDemoMode()) {
    let list = demoPosts;
    if (opts.authorId) list = list.filter((p) => p.author.id === opts.authorId);
    if (opts.postId) list = list.filter((p) => p.id === opts.postId);
    if (opts.mode === "following") list = list.filter((p) => p.author.id === "u5");
    return list;
  }
  const supabase = await createClient();
  let q = supabase.from("feed_posts").select("*")
    .order("created_at", { ascending: false }).limit(50);
  if (opts.postId) q = q.eq("id", opts.postId);
  if (opts.authorId) q = q.eq("author_id", opts.authorId);
  if (opts.mode === "following" && !opts.authorId && !opts.postId) {
    const { data: f } = await supabase.from("follows").select("following_id").eq("follower_id", viewerId);
    q = q.in("author_id", [viewerId, ...(f ?? []).map((x) => x.following_id)]);
  }
  const { data } = await q;
  const authors = await profilesById((data ?? []).map((p) => p.author_id as string));
  const ids = (data ?? []).map((p) => p.id);
  const { data: st } = ids.length ? await supabase.from("stars").select("target_id").eq("giver_id", viewerId).eq("target_type", "post").in("target_id", ids) : { data: [] };
  const starred = new Set((st ?? []).map((x) => x.target_id));
  return (data ?? []).map((p: Record<string, unknown>) => ({
    ...(p as unknown as FeedPost),
    author: authors.get(p.author_id as string) ?? { id: p.author_id as string, full_name: "—", avatar_url: null, headline: null, star_count: 0 },
    starred: starred.has(p.id as string), mine: p.author_id === viewerId,
  }));
}

export async function listComments(postId: string, viewerId: string): Promise<FeedComment[]> {
  if (isDemoMode()) return postId === "fp1" ? [{ id: "c1", body: "Zo'r, mas'uliyatli xabar berish — to'g'ri yo'l.", created_at: ago(1), author: { id: "u5", full_name: "Kamola (demo)", avatar_url: null }, mine: false }] : [];
  const supabase = await createClient();
  const { data } = await supabase.from("feed_comments").select("id, body, created_at, author_id")
    .eq("post_id", postId).order("created_at").limit(100);
  const authors = await profilesById((data ?? []).map((c) => c.author_id as string));
  return (data ?? []).map((c: Record<string, unknown>) => ({ id: c.id as string, body: c.body as string, created_at: c.created_at as string,
    author: authors.get(c.author_id as string) ?? { id: c.author_id as string, full_name: "—", avatar_url: null }, mine: c.author_id === viewerId }));
}

/** Batch-load public author cards (avoids relying on embedded joins through the view). */
export async function profilesById(ids: string[]) {
  const uniq = [...new Set(ids.filter(Boolean))];
  const map = new Map<string, FeedPost["author"]>();
  if (!uniq.length || isDemoMode()) return map;
  const supabase = await createClient();
  const { data } = await supabase.from("public_profiles").select("id, full_name, avatar_url, headline, star_count").in("id", uniq);
  (data ?? []).forEach((p) => map.set(p.id as string, p as FeedPost["author"]));
  return map;
}
