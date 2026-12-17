import { Card, CardHeader } from "@/components/ui";
import { ActionForm, FieldError } from "@/components/shared/action-form";
import { updateProfile } from "@/features/account/actions";
import { DeleteAccount, PreferencesForm } from "@/features/account/settings-client";
import { DiscoverableToggle } from "@/features/social/discoverable-toggle";
import { requireViewer } from "@/lib/session";
import { isDemoMode } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Sozlamalar" };
const L = ({ children }: { children: React.ReactNode }) => <span className="mb-1.5 block text-sm font-medium text-ink-soft">{children}</span>;
const DEFAULT = { notify_deadlines: true, notify_deadline_days: 7, notify_matches: true, notify_messages: true, notify_projects: true, notify_email: false,
  show_portfolio_to_partners: false, allow_messages_from: "connections" as const };

export default async function Page() {
  const { profile: p } = await requireViewer();
  let prefs = DEFAULT;
  if (!isDemoMode()) {
    const supabase = await createClient();
    const { data } = await supabase.from("user_preferences").select("*").eq("user_id", p.id).maybeSingle();
    if (data) prefs = { ...DEFAULT, ...data };
  }
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div><h1 className="text-2xl font-semibold tracking-tight sm:text-[30px]">Sozlamalar</h1><p className="mt-1.5 text-ink-muted">Profil, maxfiylik va bildirishnomalar.</p></div>
      <Card>
        <CardHeader title="Profil" subtitle="Shahar va yosh oralig'i hech qachon ommaga ko'rsatilmaydi" />
        <ActionForm action={updateProfile} submitLabel="Saqlash" className="space-y-5 p-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block"><L>To'liq ism</L><input name="full_name" defaultValue={p.full_name} className="input" /><FieldError name="full_name" /></label>
            <label className="block"><L>Username</L><input name="username" defaultValue={p.username ?? ""} className="input" /><FieldError name="username" /></label>
          </div>
          <label className="block"><L>Qisqa sarlavha</L><input name="headline" defaultValue={p.headline ?? ""} className="input" maxLength={160} placeholder="Masalan: Data analytics talabasi" /></label>
          <label className="block"><L>O'zingiz haqingizda</L><textarea name="bio" defaultValue={p.bio ?? ""} rows={4} className="textarea" maxLength={1200} /></label>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="block"><L>Shahar</L><input name="city" defaultValue={p.city ?? ""} className="input" /></label>
            <label className="block"><L>Profil ko'rinishi</L><select name="profile_visibility" defaultValue={p.profile_visibility} className="input">
              <option value="private">Yopiq (tavsiya etiladi)</option><option value="partners">Faqat tasdiqlangan hamkorlar</option><option value="public">Ommaviy</option></select></label>
          </div>
        </ActionForm>
      </Card>
      <Card id="notifications"><CardHeader title="Bildirishnomalar va maxfiylik" /><div className="p-3">
        <DiscoverableToggle initial={(p as unknown as { discoverable?: boolean }).discoverable ?? true} /><PreferencesForm initial={prefs} /></div></Card>
      <Card className="border-rose-200"><CardHeader title="Hisobni o'chirish" /><div className="p-6 pt-4"><DeleteAccount /></div></Card>
    </div>
  );
}
