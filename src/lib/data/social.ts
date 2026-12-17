import "server-only";
import { isDemoMode } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { DEMO_USER_ID } from "@/lib/demo/data";

export interface Post { id: string; author_id: string; author_name: string; kind: string; topic: string; title: string; body: string; comment_count: number; reaction_count: number; created_at: string; is_demo: boolean }
const ago = (h: number) => new Date(Date.now() - h * 36e5).toISOString();
const demoPosts: Post[] = [
  { id: "cp1", author_id: "u2", author_name: "Malika (demo)", kind: "question", topic: "Stipendiyalar", title: "Motivatsion xatda nimalarga e'tibor berish kerak?", body: "Birinchi marta xorijiy stipendiyaga topshiryapman. Tuzilma va hajm bo'yicha maslahat bering.", comment_count: 6, reaction_count: 14, created_at: ago(3), is_demo: true },
  { id: "cp2", author_id: "u6", author_name: "Bekzod (demo)", kind: "learning", topic: "Dasturlash", title: "React o'rganish guruhi — har shanba onlayn", body: "Boshlang'ich daraja uchun haftalik guruh. Har kim o'z mini-loyihasini ko'rsatadi.", comment_count: 3, reaction_count: 21, created_at: ago(20), is_demo: true },
  { id: "cp3", author_id: "u5", author_name: "Kamola (demo)", kind: "project", topic: "Tadqiqot", title: "Havo sifati loyihamizga dizayner kerak", body: "OPENLAB'dagi loyihamiz uchun vizual hisobot tayyorlashda yordam beradigan dizayner izlayapmiz.", comment_count: 2, reaction_count: 9, created_at: ago(30), is_demo: true },
];

export async function listPosts(topic?: string): Promise<Post[]> {
  if (isDemoMode()) return demoPosts.filter((p) => !topic || p.topic === topic);
  const supabase = await createClient();
  let q = supabase.from("community_posts").select("*, author:public_profiles!community_posts_author_id_fkey(full_name)").order("created_at", { ascending: false }).limit(50);
  if (topic) q = q.eq("topic", topic);
  const { data } = await q;
  return (data ?? []).map((p: Record<string, unknown>) => ({ ...p, author_name: (p.author as { full_name?: string })?.full_name ?? "—" })) as Post[];
}

export interface Conversation { id: string; title: string; last: string | null; last_at: string | null; unread: boolean }
export interface Message { id: string; sender_id: string; sender_name: string; body: string | null; created_at: string; mine: boolean }

export async function listConversations(userId: string): Promise<Conversation[]> {
  if (isDemoMode()) return [
    { id: "cv1", title: "MahallaTutor jamoasi", last: "Ertaga 19:00 da qo'ng'iroq qilamizmi?", last_at: ago(1), unread: true },
    { id: "cv2", title: "Kamola (demo)", last: "Tozalash qoidalarini daftarga yozdim.", last_at: ago(26), unread: false },
  ];
  const supabase = await createClient();
  const { data } = await supabase.from("conversation_participants")
    .select("last_read_at, conversation:conversations(id, kind, last_message_at, project:projects(name), participants:conversation_participants(user_id, profile:public_profiles(full_name)), messages(body, created_at))")
    .eq("user_id", userId);
  return (data ?? []).map((row: Record<string, unknown>) => {
    const c = row.conversation as Record<string, unknown>;
    const others = ((c.participants as { user_id: string; profile: { full_name: string } }[]) ?? []).filter((p) => p.user_id !== userId);
    const msgs = ((c.messages as { body: string; created_at: string }[]) ?? []).sort((a, b) => b.created_at.localeCompare(a.created_at));
    return { id: c.id as string, title: c.kind === "project" ? (c.project as { name: string })?.name ?? "Loyiha" : others.map((o) => o.profile?.full_name).join(", ") || "Suhbat",
      last: msgs[0]?.body ?? null, last_at: (c.last_message_at as string) ?? null,
      unread: !!c.last_message_at && (!row.last_read_at || (row.last_read_at as string) < (c.last_message_at as string)) };
  }).sort((a, b) => (b.last_at ?? "").localeCompare(a.last_at ?? ""));
}

export async function getMessages(conversationId: string, userId: string): Promise<Message[] | null> {
  if (isDemoMode()) {
    if (!["cv1", "cv2"].includes(conversationId)) return null;
    return [
      { id: "m1", sender_id: "u2", sender_name: "Malika (demo)", body: "Salom! Ro'yxatdan o'tish ekrani qanday ketyapti?", created_at: ago(5), mine: false },
      { id: "m2", sender_id: DEMO_USER_ID, sender_name: "Sardor Demo", body: "Validatsiyani tugatdim, bugun PR ochaman.", created_at: ago(4), mine: true },
      { id: "m3", sender_id: "u2", sender_name: "Malika (demo)", body: "Ertaga 19:00 da qo'ng'iroq qilamizmi?", created_at: ago(1), mine: false },
    ];
  }
  const supabase = await createClient();
  const { data, error } = await supabase.from("messages").select("id, sender_id, body, created_at, sender:public_profiles(full_name)")
    .eq("conversation_id", conversationId).order("created_at").limit(300);
  if (error) return null;
  await supabase.from("conversation_participants").update({ last_read_at: new Date().toISOString() }).eq("conversation_id", conversationId).eq("user_id", userId);
  return (data ?? []).map((m: Record<string, unknown>) => ({ id: m.id as string, sender_id: m.sender_id as string, body: m.body as string,
    created_at: m.created_at as string, sender_name: (m.sender as { full_name?: string })?.full_name ?? "—", mine: m.sender_id === userId }));
}
