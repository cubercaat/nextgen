# NEXTGEN — Youth Opportunity & Development Ecosystem

> One platform. Unlimited possibilities. · *Kelajaging uchun barcha imkoniyatlar — bitta platformada.*

NEXTGEN O'zbekiston yoshlari uchun bepul ekotizim: imkoniyatlarni topish, ko'nikmani amalda isbotlash, shaxsiy rivojlanish yo'l xaritasi, g'oyadan loyihagacha va ochiq tadqiqot — bitta hisob, bitta profil.

| Modul | Nima qiladi |
|---|---|
| **Opportunities** | Stipendiya, grant, amaliyot, xakaton va boshqalar. Rasmiy manba + tekshiruv sanasi, "Siz uchun tavsiya" (sababi bilan), 8 bosqichli ariza kuzatuvi, muddat eslatmalari |
| **PROOFIT** | Amaliy topshiriqlar, ochiq baholash mezonlari, mentor bahosi, avtomatik portfolio va ommaviy `/p/<slug>` havola |
| **FUTUREMAP** | Maqsad + daraja → bosqichli yo'l xaritasi, vazifalar, progress. Qoidalarga asoslangan generator (AI-ready) |
| **IDEA FACTORY** | G'oya e'lon qilish, ovoz, jamoa arizalari, loyiha maydoni (bosqichlar, vazifalar taxtasi) |
| **OPENLAB** | Tadqiqot loyihalari, jamoa, vaqt belgili daftar, Open Data markazi, Leaflet xarita, vizualizatsiya laboratoriyasi, nashrlar, mentorlar, tanlovlar |

Shuningdek: hamjamiyat, xabarlar, bildirishnomalar, global qidiruv, sozlamalar (maxfiylik, hisobni o'chirish), admin panel, hamkorlar portali, UZ / RU / EN.

## Texnologiyalar

Next.js 15 (App Router, Server Actions) · React 19 · TypeScript · Tailwind CSS · Lucide · Recharts · Leaflet / react-leaflet (OpenStreetMap + CARTO) · PapaParse · Zod · Supabase (Postgres, Auth, Storage, RLS) · Geist shrifti · Vercel.

## Tezkor boshlash

```bash
npm install
cp .env.example .env.local     # kalitlarni kiriting (pastga qarang)
npm run dev                    # http://localhost:3000
```

**Demo rejim.** `.env.local` da Supabase kalitlari bo'lmasa, ilova avtomatik ravishda *demo rejimda* ishlaydi: barcha sahifalar namunaviy ma'lumot bilan ochiladi, tepada sariq "Demo rejim" banneri turadi va har qanday yozish amali **"Demo rejim: saqlanmadi"** xabarini qaytaradi (soxta muvaffaqiyat ko'rsatilmaydi). Dizaynni ko'rish va Vercel'da preview uchun qulay.

## Muhit o'zgaruvchilari

| O'zgaruvchi | Majburiy | Izoh |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | ha* | Supabase → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ha* | o'sha joyda, `anon public` |
| `SUPABASE_SERVICE_ROLE_KEY` | ha* | **faqat server**. Seed skripti va dataset yuklab olish havolalari uchun. Hech qachon `NEXT_PUBLIC_` bilan boshlamang |
| `NEXT_PUBLIC_SITE_URL` | ha | Email havolalari va OAuth redirect uchun (`https://sizning-domen.uz`) |
| `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED` | yo'q | `true` — Google tugmasi ko'rinadi (provider Supabase'da sozlangan bo'lishi kerak) |
| `ANTHROPIC_API_KEY` | yo'q | FUTUREMAP AI generatori uchun joy. Bo'sh bo'lsa qoidalarga asoslangan generator ishlaydi va UI buni ochiq aytadi |
| `RESEND_API_KEY` | yo'q | Email bildirishnomalar (keyingi bosqich) |

\* Bo'lmasa — demo rejim.

## Ma'lumotlar bazasi

Migratsiyalar `supabase/migrations/` da:

- `0001_init.sql` — 35+ jadval (profiles, opportunities, challenges, roadmaps, ideas, projects, community, messaging, notifications, organizations, reports, moderation_actions, audit_logs …), enumlar, indekslar (full-text, trigram), triggerlar, RLS siyosatlari, Storage bucketlar, rate-limit funksiyasi, `delete_my_account()`, `decide_project_application()`, `start_direct_conversation()`
- `0002_openlab.sql` — OPENLAB: regions (14 hudud, ISO 3166-2:UZ, viloyat markazlari koordinatalari), research_categories, research_projects, research_members, join requests/invites, notebook_entries (append-only), datasets, publications, research_challenges, mentor_profiles, mentorship_requests

**O'rnatish (bittasini tanlang):**

```bash
# 1) Supabase CLI
supabase link --project-ref <ref>
supabase db push

# 2) Yoki Supabase Dashboard → SQL Editor: avval 0001_init.sql, keyin 0002_openlab.sql faylini to'liq joylab, Run
```

Ikkala migratsiya Postgres 16 da tekshirilgan; RLS sinovlari (o'z rolini oshirish, "tasdiqlangan" e'lonni o'zi yuborish, rozilik rejasisiz odamlar ishtirokidagi tadqiqot, daftarni tahrirlash, o'zini mentor sifatida tasdiqlash, datasetni "rasmiy" deb belgilash) — barchasi bazaning o'zida rad etiladi.

### Birinchi admin

Ro'yxatdan o'ting, so'ng SQL Editor'da:

```sql
update public.profiles set role = 'admin' where id = (select id from auth.users where email = 'siz@email.uz');
```

Admin parol kodda saqlanmaydi.

### Demo ma'lumotlar (faqat development)

```bash
DEMO_PASSWORD='kuchli-parol-tanlang' npm run db:seed
```

Demo akkauntlar (`demo.admin@nextgen.local` va boshqalar) yaratiladi, parol — siz bergan `DEMO_PASSWORD`. Barcha imkoniyatlar `verification = demo`, tashkilotlar "(namuna)", datasetlar "sintetik" deb belgilanadi — hech biri haqiqiy deb ko'rsatilmaydi. `NODE_ENV=production` da skript ishlamaydi.

## Supabase sozlamalari

1. **Authentication → URL Configuration:** Site URL = `NEXT_PUBLIC_SITE_URL`; Redirect URLs ga `https://<domen>/auth/callback` qo'shing.
2. **Authentication → Providers → Google** (ixtiyoriy): Client ID/Secret, so'ng `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=true`.
3. Email tasdiqlash yoqilgan bo'lsin (sukut bo'yicha yoqilgan).

## Buyruqlar

| Buyruq | |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / ishga tushirish |
| `npm run typecheck` | TypeScript tekshiruvi |
| `npm run db:seed` | Demo ma'lumotlar (dev) |

## Deploy

**Vercel:** repo'ni import qiling → Environment Variables'ga yuqoridagilarni qo'shing → Deploy. Supabase'da Redirect URL'ni yangi domenga moslang.

**O'z serveringiz (masalan orax.uz, Node 20+):** `npm ci && npm run build && npm start` (`PORT` orqali port). Reverse proxy (nginx) va HTTPS kerak.

## Arxitektura

```
src/
  app/                 # marshrutlar: (auth), (app) — himoyalangan, p/[slug] — ommaviy portfolio, api/
  components/ui        # dizayn tizimi (Button, Card, Badge, Field, toast, trust badge'lar)
  components/layout    # AppShell: yig'iladigan sidebar, topbar, mobil pastki menyu
  features/<modul>/    # server actions (zod validatsiya) + modul komponentlari
  lib/data/            # ma'lumot qatlami: Supabase yoki demo (bir xil interfeys)
  lib/i18n/            # UZ/RU/EN lug'atlar, yorliqlar
  lib/session.ts       # getViewer / requireRole — server tomonda
  lib/actions.ts       # withUser(): demo-guard, auth, rol, rate-limit, xatolarni xavfsiz qaytarish
supabase/migrations/   # SQL
scripts/seed.ts        # dev seed
```

**Xavfsizlik:** har bir yozish amali serverda `withUser()` orqali o'tadi (auth + rol + rate limit), keyin bazada RLS yana tekshiradi; admin sahifasi server layout'da `requireRole()` bilan himoyalangan; `role`/`status` o'zgarishi trigger bilan bloklangan; ishonch ustunlari (`verified`, `is_official`, `mentor_reviewed`) faqat staff tomonidan o'zgaradi; foydalanuvchi havolalari faqat `https`; xavfsizlik headerlari `next.config.ts` da; service-role kaliti faqat serverda.

**Halollik qoidalari kodda:** imkoniyatni kuzatish ≠ ariza topshirish (UI har joyda aytadi); demo kontent doim belgilangan; PROOFIT bahosi rasmiy malaka emas; nashrlar "peer-reviewed" deb atalmaydi; xaritadagi belgilar viloyat markazida va bu ochiq yozilgan; AI ishlamasa — qoidalar generatori ekani ko'rsatiladi.

## Holat

**Tayyor (MVP):** yuqoridagi barcha modullar, auth oqimi, onboarding, dashboard, admin panel (imkoniyatlar moderatsiyasi, PROOFIT ko'rigi, shikoyatlar, OPENLAB moderatsiyasi, tashkilotlar, foydalanuvchilar/rollar, analitika), hamkorlar portali, qidiruv, xabarlar, bildirishnomalar, sozlamalar.

**Keyingi bosqichlar:**
- FUTUREMAP AI generatsiyasini ulash (`ANTHROPIC_API_KEY`) — hozir qoidalar generatori
- Email bildirishnomalar (Resend) va muddat eslatmalari uchun cron (Supabase scheduled function)
- Realtime xabarlar (Supabase Realtime), fayl yuborish
- Hamjamiyatda izohlar/reaksiyalar UI'si (jadval va RLS tayyor)
- OPENLAB: XLSX/JSON brauzer ko'rinishi, takliflar (invite) UI'si, loyiha muhokamalari
- Hamkor tashkilot paneli: arizalarni boshqarish, homiylik kampaniyalari, analitika
- RU/EN tarjimalarni to'liq qilish (hozir navigatsiya va asosiy matnlar)
- E2E testlar (Playwright)
