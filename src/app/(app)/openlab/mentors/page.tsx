import { BadgeCheck, CircleDashed } from "lucide-react";
import { Avatar, Badge, Card } from "@/components/ui";
import { DemoBadge } from "@/components/ui/badges";
import { ActionForm, FieldError } from "@/components/shared/action-form";
import { becomeMentor, requestMentorship } from "@/features/openlab/actions";
import { requireViewer } from "@/lib/session";
import { listMentors, listResearch } from "@/lib/data/openlab";

export const metadata = { title: "Mentorlar" };
export default async function Page() {
  const { profile } = await requireViewer();
  const [mentors, research] = await Promise.all([listMentors(), listResearch()]);
  const mine = research.filter((r) => r.members.some((m) => m.user_id === profile.id));
  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight">Mentor Connect</h1>
      <p className="mb-6 mt-1 text-sm text-ink-muted">Tadqiqotchilar va mutaxassislar bilan bog'laning. “Tasdiqlangan” belgisi moderator hujjatlarni tekshirgandan keyin beriladi.</p>
      <div className="grid gap-4 lg:grid-cols-2">
        {mentors.map((m) => (
          <Card key={m.user_id} className="p-6">
            <div className="flex items-start gap-4"><Avatar name={m.full_name} size={52} />
              <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-1.5"><p className="font-semibold">{m.full_name}</p>
                {m.verified ? <Badge tone="brand"><BadgeCheck className="h-3.5 w-3.5" />Tasdiqlangan</Badge> : <Badge><CircleDashed className="h-3.5 w-3.5" />Tasdiqlanmagan</Badge>}{m.is_demo && <DemoBadge />}</div>
                <p className="text-sm text-ink-muted">{m.title}{m.affiliation && ` · ${m.affiliation}`}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">{m.expertise.map((e) => <Badge key={e}>{e}</Badge>)}</div></div></div>
            <details className="group mt-5 border-t border-line pt-4">
              <summary className="cursor-pointer list-none text-sm font-semibold text-brand-700">{m.accepting ? "Mentorlik so'rash →" : "Hozircha so'rov qabul qilmaydi"}</summary>
              {m.accepting && <ActionForm action={requestMentorship} submitLabel="Yuborish" className="mt-4 space-y-3">
                <input type="hidden" name="mentor_id" value={m.user_id} />
                <div className="grid gap-3 sm:grid-cols-2">
                  <select name="kind" className="input h-10 text-sm"><option value="guidance">Yo'naltirish</option><option value="feedback">Loyiha bo'yicha fikr</option><option value="publication_review">Nashr ko'rigi</option><option value="session">Guruh sessiyasi</option></select>
                  <select name="project_id" className="input h-10 text-sm"><option value="">Loyihasiz</option>{mine.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}</select></div>
                <textarea name="message" rows={3} className="textarea text-sm" placeholder="Nimada yordam kerak?" /><FieldError name="message" />
              </ActionForm>}
            </details>
          </Card>
        ))}
      </div>
      <Card className="mt-6 p-6">
        <h2 className="font-semibold">Mentor bo'lish</h2><p className="mt-1 text-sm text-ink-muted">Tajribangizni ulashing. Profil moderator tekshiruvigacha “Tasdiqlanmagan” ko'rinadi.</p>
        <ActionForm action={becomeMentor} submitLabel="Mentor profilini yaratish" className="mt-5 grid gap-4 sm:grid-cols-2">
          <input name="title" className="input" placeholder="Lavozim yoki unvon" /><input name="affiliation" className="input" placeholder="Tashkilot (ixtiyoriy)" />
          <input name="expertise" className="input sm:col-span-2" placeholder="Mutaxassislik (vergul bilan)" />
          <textarea name="bio" rows={3} className="textarea sm:col-span-2" placeholder="Qisqacha tajriba" /><div className="sm:col-span-2"><FieldError name="bio" /></div>
          <input name="credentials_url" className="input sm:col-span-2" placeholder="Tasdiqlovchi havola: ilmiy profil, LinkedIn (https://)" />
        </ActionForm>
      </Card>
    </>
  );
}
