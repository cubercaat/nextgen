import { NextResponse } from "next/server";
import { isDemoMode } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  if (isDemoMode()) return NextResponse.json({ error: "Demo rejim" }, { status: 400 });
  const { slug } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Kirish talab qilinadi" }, { status: 401 });
  // RLS: only published datasets (or own/staff) are visible here
  const { data: ds } = await supabase.from("datasets").select("id, file_path, status, contains_personal_data").eq("slug", slug).maybeSingle();
  if (!ds?.file_path || ds.status !== "published") return NextResponse.json({ error: "Topilmadi" }, { status: 404 });
  const admin = createAdminClient();
  const { data, error } = await admin.storage.from("datasets").createSignedUrl(ds.file_path, 60);
  if (error || !data) return NextResponse.json({ error: "Yuklab bo'lmadi" }, { status: 500 });
  const { data: cur } = await admin.from("datasets").select("download_count").eq("id", ds.id).single();
  await admin.from("datasets").update({ download_count: (cur?.download_count ?? 0) + 1 }).eq("id", ds.id);
  return NextResponse.redirect(data.signedUrl);
}
