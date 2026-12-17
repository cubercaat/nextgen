"use client";
import * as React from "react";
import { useRouter } from "next/navigation";
import { Camera, Check, Copy, ImagePlus, Loader2, Pin, PinOff, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui";
import { useActionToast, useToast } from "@/components/ui/toast";
import { ActionForm, FieldError } from "@/components/shared/action-form";
import { GithubIcon } from "@/components/shared/brand-icons";
import { createClient } from "@/lib/supabase/client";
import { COVER_PRESETS, coverStyle } from "@/lib/portfolio-covers";
import { LANG_COLORS } from "@/lib/lang-colors";
import { cn } from "@/lib/utils";
import { addManualProject, importGithubRepos, listMyGithubRepos, savePortfolioProfile, setProfileImage, updateProject } from "./actions";
import type { PortfolioProject, PortfolioView } from "@/lib/data/portfolio";
import type { GhRepo } from "@/lib/github";

/** Resize in the browser before upload: keeps files small and strips EXIF/location metadata. */
async function toWebp(file: File, maxW: number, maxH: number): Promise<Blob> {
  if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) throw new Error("Faqat PNG, JPG yoki WEBP rasm");
  if (file.size > 15 * 1024 * 1024) throw new Error("Rasm 15 MB dan katta");
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, maxW / bmp.width, maxH / bmp.height);
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("Rasmni o'qib bo'lmadi"))), "image/webp", 0.86));
}

async function uploadImage(bucket: "avatars" | "covers", userId: string, file: File, max: [number, number]) {
  const blob = await toWebp(file, ...max);
  const sb = createClient();
  const path = `${userId}/${Date.now()}.webp`;
  const { error } = await sb.storage.from(bucket).upload(path, blob, { contentType: "image/webp", upsert: false });
  if (error) throw new Error("Yuklab bo'lmadi: " + error.message);
  return sb.storage.from(bucket).getPublicUrl(path).data.publicUrl;
}

function useImagePicker(onFile: (f: File) => void) {
  const ref = React.useRef<HTMLInputElement>(null);
  const input = <input ref={ref} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); e.target.value = ""; }} />;
  return { open: () => ref.current?.click(), input };
}

export function AvatarButton({ userId, githubAvatar, demo }: { userId: string; githubAvatar: string | null; demo: boolean }) {
  const [busy, setBusy] = React.useState(false);
  const [menu, setMenu] = React.useState(false);
  const show = useActionToast(); const { push } = useToast(); const router = useRouter();
  const run = async (fn: () => Promise<string>) => {
    setBusy(true); setMenu(false);
    try { const v = await fn(); if (show(await setProfileImage("avatar", v))) router.refresh(); }
    catch (e) { push({ tone: "error", text: (e as Error).message }); }
    finally { setBusy(false); }
  };
  const picker = useImagePicker((f) => run(async () => { if (demo) throw new Error("Demo rejim: rasm yuklanmaydi"); return uploadImage("avatars", userId, f, [512, 512]); }));
  return (
    <div className="relative">
      {picker.input}
      <button onClick={() => setMenu((m) => !m)} aria-label="Profil rasmini o'zgartirish"
        className="grid h-9 w-9 place-items-center rounded-full bg-ink text-white ring-4 ring-white transition hover:bg-ink/85">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
      </button>
      {menu && (
        <div className="absolute left-0 top-11 z-20 w-56 animate-fade-up rounded-2xl border border-line bg-white p-1.5 shadow-pop">
          <button onClick={picker.open} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm hover:bg-canvas"><ImagePlus className="h-4 w-4" />Rasm yuklash</button>
          {githubAvatar && <button onClick={() => run(async () => githubAvatar)} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm hover:bg-canvas"><GithubIcon />GitHub rasmini olish</button>}
          <button onClick={() => run(async () => "")} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-rose-700 hover:bg-rose-50"><Trash2 className="h-4 w-4" />Rasmni olib tashlash</button>
        </div>
      )}
    </div>
  );
}

export function CoverButton({ userId, current, demo }: { userId: string; current: string | null; demo: boolean }) {
  const [open, setOpen] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const show = useActionToast(); const { push } = useToast(); const router = useRouter();
  const apply = async (fn: () => Promise<string>) => {
    setBusy(true);
    try { const v = await fn(); if (show(await setProfileImage("cover", v))) { router.refresh(); setOpen(false); } }
    catch (e) { push({ tone: "error", text: (e as Error).message }); }
    finally { setBusy(false); }
  };
  const picker = useImagePicker((f) => apply(async () => { if (demo) throw new Error("Demo rejim: rasm yuklanmaydi"); return uploadImage("covers", userId, f, [2000, 800]); }));
  return (
    <>
      {picker.input}
      <button onClick={() => setOpen(true)} className="inline-flex h-9 items-center gap-2 rounded-full bg-white/90 px-3.5 text-sm font-medium text-ink shadow-card backdrop-blur transition hover:bg-white">
        <ImagePlus className="h-4 w-4" />Muqova
      </button>
      {open && (
        <div className="fixed inset-0 z-[60] grid place-items-end bg-ink/30 backdrop-blur-[2px] sm:place-items-center sm:p-4" onClick={() => setOpen(false)}>
          <div className="w-full max-w-lg animate-fade-up rounded-t-3xl bg-white p-6 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between"><h3 className="text-lg font-semibold">Muqova</h3><button onClick={() => setOpen(false)} className="rounded-lg p-1.5 hover:bg-canvas"><X className="h-5 w-5" /></button></div>
            <p className="mt-1 text-sm text-ink-muted">O'z rasmingizni yuklang (tavsiya: 1600×600) yoki tayyor uslubni tanlang.</p>
            <button onClick={picker.open} disabled={busy} className="mt-4 flex h-24 w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-line-strong text-sm font-medium text-ink-soft hover:border-brand-400 hover:bg-brand-50/40">
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}Rasm yuklash
            </button>
            <div className="mt-4 grid grid-cols-3 gap-2.5">
              {Object.entries(COVER_PRESETS).map(([k, v]) => {
                const val = `preset:${k}`;
                return (
                  <button key={k} disabled={busy} onClick={() => apply(async () => val)} className={cn("group relative h-16 overflow-hidden rounded-xl ring-offset-2", (current ?? "preset:emerald") === val && "ring-2 ring-brand-600")} style={coverStyle(val)}>
                    <span className="absolute bottom-1.5 left-2 text-[11px] font-semibold text-white drop-shadow">{v.label}</span>
                    {(current ?? "preset:emerald") === val && <Check className="absolute right-1.5 top-1.5 h-4 w-4 text-white" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function ShareLinkButton({ slug, isPublic }: { slug: string | null; isPublic: boolean }) {
  const [copied, setCopied] = React.useState(false);
  if (!slug || !isPublic) return null;
  return (
    <Button variant="secondary" size="sm" onClick={() => { navigator.clipboard?.writeText(`${location.origin}/p/${slug}`); setCopied(true); setTimeout(() => setCopied(false), 1800); }}>
      {copied ? <Check className="h-4 w-4 text-brand-600" /> : <Copy className="h-4 w-4" />}{copied ? "Nusxalandi" : "Havolani nusxalash"}
    </Button>
  );
}

export function ProjectManage({ x }: { x: PortfolioProject }) {
  const [pending, start] = React.useTransition();
  const show = useActionToast(); const router = useRouter();
  if (x.source === "proofit" || x.source === "openlab" || !x.id) return null;
  return (
    <div className="flex gap-1.5">
      <button disabled={pending} title={x.featured ? "Asosiylardan olish" : "Asosiy qilish"} onClick={() => start(async () => { if (show(await updateProject(x.id!, { featured: !x.featured }))) router.refresh(); })}
        className="grid h-8 w-8 place-items-center rounded-lg bg-white/95 text-ink shadow-card hover:bg-white">{x.featured ? <PinOff className="h-4 w-4" /> : <Pin className="h-4 w-4" />}</button>
      <button disabled={pending} title="O'chirish" onClick={() => { if (confirm(`“${x.title}” portfoliodan olib tashlansinmi?`)) start(async () => { if (show(await updateProject(x.id!, { remove: true }))) router.refresh(); }); }}
        className="grid h-8 w-8 place-items-center rounded-lg bg-white/95 text-rose-700 shadow-card hover:bg-white"><Trash2 className="h-4 w-4" /></button>
    </div>
  );
}

export function GithubImport({ connected }: { connected: boolean }) {
  const [open, setOpen] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [repos, setRepos] = React.useState<GhRepo[]>([]);
  const [sel, setSel] = React.useState<Set<string>>(new Set());
  const [q, setQ] = React.useState("");
  const [pending, start] = React.useTransition();
  const show = useActionToast(); const router = useRouter();
  const load = async () => {
    setOpen(true); setLoading(true);
    const r = await listMyGithubRepos();
    setLoading(false);
    if (!r.ok) { show(r); setOpen(false); return; }
    setRepos(r.data!.repos);
    setSel(new Set(r.data!.repos.filter((x) => r.data!.imported.includes(x.html_url)).map((x) => x.full_name)));
  };
  const list = repos.filter((r) => !q || (r.name + (r.description ?? "")).toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <Button size="sm" variant={connected ? "secondary" : "primary"} onClick={load}><GithubIcon />{connected ? "GitHub loyihalari" : "GitHub'ni ulash"}</Button>
      {open && (
        <div className="fixed inset-0 z-[60] grid place-items-end bg-ink/30 backdrop-blur-[2px] sm:place-items-center sm:p-4" onClick={() => setOpen(false)}>
          <div className="flex max-h-[88dvh] w-full max-w-2xl animate-fade-up flex-col rounded-t-3xl bg-white sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
            <div className="border-b border-line p-5">
              <div className="flex items-center justify-between"><h3 className="flex items-center gap-2 text-lg font-semibold"><GithubIcon className="h-5 w-5" />Portfolioga loyiha tanlang</h3>
                <button onClick={() => setOpen(false)} className="rounded-lg p-1.5 hover:bg-canvas"><X className="h-5 w-5" /></button></div>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Repozitoriy qidirish" className="input mt-3 h-10" />
            </div>
            <div className="flex-1 overflow-y-auto p-3">
              {loading ? <div className="grid h-40 place-items-center text-sm text-ink-muted"><Loader2 className="h-5 w-5 animate-spin" /></div>
                : list.length ? list.map((r) => {
                  const on = sel.has(r.full_name);
                  return (
                    <button key={r.full_name} onClick={() => setSel((s) => { const n = new Set(s); if (n.has(r.full_name)) n.delete(r.full_name); else n.add(r.full_name); return n; })}
                      className={cn("flex w-full items-start gap-3 rounded-xl p-3 text-left transition", on ? "bg-brand-50" : "hover:bg-canvas")}>
                      <span className={cn("mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border", on ? "border-brand-600 bg-brand-600 text-white" : "border-line-strong")}>{on && <Check className="h-3.5 w-3.5" />}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-mono text-sm font-semibold">{r.name}</span>
                        {r.description && <span className="mt-0.5 block line-clamp-1 text-sm text-ink-muted">{r.description}</span>}
                        <span className="mt-1.5 flex items-center gap-3 text-xs text-ink-muted">
                          {r.language && <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full" style={{ background: LANG_COLORS[r.language] ?? "#98A2B3" }} />{r.language}</span>}
                          <span>★ {r.stargazers_count}</span>{r.archived && <span>arxiv</span>}
                        </span>
                      </span>
                    </button>
                  );
                }) : <p className="p-6 text-center text-sm text-ink-muted">Ochiq repozitoriy topilmadi.</p>}
            </div>
            <div className="flex items-center justify-between gap-3 border-t border-line p-4">
              <span className="text-sm text-ink-muted">{sel.size} ta tanlandi</span>
              <Button loading={pending} onClick={() => start(async () => { if (show(await importGithubRepos([...sel]))) { setOpen(false); router.refresh(); } })}>Saqlash</Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function AddProject({ userId, demo }: { userId: string; demo: boolean }) {
  const [open, setOpen] = React.useState(false);
  const [cover, setCover] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const { push } = useToast();
  const picker = useImagePicker(async (f) => {
    if (demo) { push({ tone: "info", text: "Demo rejim: rasm yuklanmaydi" }); return; }
    setBusy(true);
    try { setCover(await uploadImage("covers", userId, f, [1200, 700])); } catch (e) { push({ tone: "error", text: (e as Error).message }); } finally { setBusy(false); }
  });
  return (
    <>
      <Button size="sm" variant="secondary" onClick={() => setOpen(true)}><Plus className="h-4 w-4" />Loyiha qo'shish</Button>
      {open && (
        <div className="fixed inset-0 z-[60] grid place-items-end bg-ink/30 backdrop-blur-[2px] sm:place-items-center sm:p-4" onClick={() => setOpen(false)}>
          <div className="max-h-[90dvh] w-full max-w-lg animate-fade-up overflow-y-auto rounded-t-3xl bg-white p-6 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between"><h3 className="text-lg font-semibold">Yangi loyiha</h3><button onClick={() => setOpen(false)} className="rounded-lg p-1.5 hover:bg-canvas"><X className="h-5 w-5" /></button></div>
            {picker.input}
            <button type="button" onClick={picker.open} className="mt-4 grid h-36 w-full place-items-center overflow-hidden rounded-2xl border border-dashed border-line-strong text-sm text-ink-muted hover:border-brand-400"
              style={cover ? { backgroundImage: `url("${cover}")`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}>
              {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : !cover && <span className="flex items-center gap-2"><ImagePlus className="h-4 w-4" />Skrinshot yoki rasm (ixtiyoriy)</span>}
            </button>
            <ActionForm action={addManualProject} submitLabel="Qo'shish" className="mt-4 space-y-3" redirectTo="/portfolio">
              <input type="hidden" name="cover_url" value={cover} />
              <input name="title" className="input" placeholder="Loyiha nomi" /><FieldError name="title" />
              <textarea name="description" rows={3} className="textarea text-sm" placeholder="Qisqacha: nima qiladi, sizning rolingiz" maxLength={400} />
              <input name="homepage_url" className="input" placeholder="Jonli havola (https://)" /><FieldError name="homepage_url" />
              <input name="repo_url" className="input" placeholder="Kod havolasi (https://)" /><FieldError name="repo_url" />
              <input name="topics" className="input" placeholder="Teglar: react, dizayn, bot" />
            </ActionForm>
          </div>
        </div>
      )}
    </>
  );
}

export function ProfileForm({ p }: { p: PortfolioView }) {
  return (
    <ActionForm action={savePortfolioProfile} submitLabel="Saqlash" className="space-y-4">
      <label className="block"><span className="mb-1.5 block text-sm font-medium text-ink-soft">Sarlavha</span>
        <input name="headline" defaultValue={p.headline ?? ""} maxLength={160} className="input" placeholder="Masalan: Full-stack dasturchi · Kiberxavfsizlik" /></label>
      <label className="block"><span className="mb-1.5 block text-sm font-medium text-ink-soft">Men haqimda</span>
        <textarea name="bio" defaultValue={p.bio ?? ""} rows={4} maxLength={1200} className="textarea text-sm" /></label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block"><span className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-ink-soft"><GithubIcon />GitHub username</span>
          <input name="github_username" defaultValue={p.github_username ?? ""} className="input" placeholder="cubercaat" /><FieldError name="github_username" /></label>
        <label className="block"><span className="mb-1.5 block text-sm font-medium text-ink-soft">Telegram</span>
          <input name="telegram" defaultValue={p.links.telegram ? `@${p.links.telegram}` : ""} className="input" placeholder="@username" /><FieldError name="telegram" /></label>
        <label className="block"><span className="mb-1.5 block text-sm font-medium text-ink-soft">Veb-sayt</span>
          <input name="website" defaultValue={p.links.website ?? ""} className="input" placeholder="https://" /><FieldError name="website" /></label>
        <label className="block"><span className="mb-1.5 block text-sm font-medium text-ink-soft">LinkedIn</span>
          <input name="linkedin" defaultValue={p.links.linkedin ?? ""} className="input" placeholder="https://linkedin.com/in/…" /><FieldError name="linkedin" /></label>
      </div>
    </ActionForm>
  );
}
