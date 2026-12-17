/**
 * DEMO CONTENT — every record here is invented for development/preview.
 * All opportunities use verification = "demo", all organizations are fictional,
 * and all dataset values are synthetic. Nothing here may be presented as real.
 */
import type {
  Challenge, Dataset, Idea, Mentor, Notification, Opportunity, Profile, Project, Publication,
  ResearchChallenge, ResearchProject, NotebookEntry,
} from "@/types";

const DAY = 86_400_000;
export const inDays = (n: number) => new Date(Date.now() + n * DAY).toISOString().slice(0, 10);
const ago = (n: number) => new Date(Date.now() - n * DAY).toISOString();

export const DEMO_USER_ID = "00000000-0000-4000-8000-000000000001";

export const demoProfile: Profile = {
  id: DEMO_USER_ID,
  username: "demo_sardor",
  full_name: "Sardor Demo",
  avatar_url: null,
  headline: "Kompyuter injiniringi talabasi · Frontend",
  bio: "Demo profil. Haqiqiy shaxs emas.",
  city: "Toshkent",
  age_range: "18-21",
  education_level: "bachelor",
  experience_level: "intermediate",
  interests: ["technology", "design", "science"],
  languages: ["uz", "ru", "en"],
  role: "admin",
  onboarded: true,
  profile_visibility: "private",
  locale: "uz",
  skills: [
    { skill: "JavaScript", level: "intermediate" },
    { skill: "React", level: "intermediate" },
    { skill: "UI/UX", level: "beginner" },
    { skill: "Python", level: "beginner" },
  ],
  goals: [{ goal_key: "software_engineer", title: "Dasturiy muhandis bo'lish", is_primary: true }],
};

function opp(p: Partial<Opportunity> & Pick<Opportunity, "id" | "slug" | "type" | "title" | "organization_name" | "summary">): Opportunity {
  return {
    description: p.summary,
    requirements: [],
    eligibility: [],
    required_documents: [],
    language_requirements: null,
    funding_info: null,
    how_to_apply: "Bu namunaviy e'lon. Haqiqiy e'lonlarda rasmiy havola orqali ariza topshiriladi.",
    official_url: null,
    cover_url: null,
    country: "UZ",
    city: null,
    is_online: false,
    education_levels: [],
    skills: [],
    languages: ["uz"],
    tags: [],
    deadline: null,
    verification: "demo",
    last_verified_at: null,
    is_sponsored: false,
    bookmark_count: 0,
    published_at: ago(3),
    status: "published",
    ...p,
  };
}

export const demoOpportunities: Opportunity[] = [
  opp({
    id: "o1", slug: "kelajak-dasturchilari-stipendiyasi", type: "scholarship",
    title: "Kelajak dasturchilari stipendiyasi",
    organization_name: "Navro'z Ta'lim Jamg'armasi (namuna)",
    summary: "IT yo'nalishidagi bakalavr talabalari uchun bir yillik o'qish stipendiyasi va mentorlik dasturi.",
    description: "Dastur IT yo'nalishida o'qiyotgan, yuqori o'zlashtirishga ega va jamoat loyihalarida faol talabalarni qo'llab-quvvatlaydi. G'oliblar mentorlik sessiyalari va amaliy loyihalarda ishtirok etadi.",
    requirements: ["2–4-kurs talabasi bo'lish", "GPA 3.5 dan yuqori", "Kamida bitta amaliy loyiha"],
    eligibility: ["O'zbekiston fuqarosi", "18–25 yosh"],
    required_documents: ["Transkript", "Motivatsion xat (500 so'z)", "Portfolio havolasi"],
    language_requirements: "Ingliz tili B2",
    city: "Toshkent", education_levels: ["bachelor"], skills: ["Programming", "JavaScript", "Python"],
    tags: ["IT", "Stipendiya"], deadline: inDays(5), bookmark_count: 128,
  }),
  opp({
    id: "o2", slug: "frontend-amaliyot-dasturi", type: "internship",
    title: "Frontend dasturchi — yozgi amaliyot",
    organization_name: "Ipak Yo'li Tech (namuna)",
    summary: "React va TypeScript bilan real mahsulot ustida 3 oylik pullik amaliyot.",
    description: "Amaliyotchilar mahsulot jamoasiga qo'shilib, dizayn tizimi va foydalanuvchi interfeyslari ustida ishlaydi.",
    requirements: ["React asoslari", "Git bilan ishlash", "Haftasiga 30 soat"],
    eligibility: ["Talaba yoki yangi bitiruvchi"],
    required_documents: ["Rezyume", "GitHub profili"],
    city: "Toshkent", education_levels: ["bachelor", "graduate"], skills: ["React", "JavaScript", "UI/UX"],
    tags: ["Frontend", "Pullik"], deadline: inDays(12), bookmark_count: 86,
  }),
  opp({
    id: "o3", slug: "aral-iqlim-xakatoni", type: "hackathon",
    title: "Orol iqlim xakatoni",
    organization_name: "Yashil Kelajak Hamjamiyati (namuna)",
    summary: "48 soatlik onlayn xakaton: iqlim va suv resurslari muammolari uchun raqamli yechimlar.",
    description: "Jamoalar ochiq ma'lumotlar asosida ekologik muammolarni hal qiluvchi prototip yaratadi.",
    requirements: ["2–5 kishilik jamoa"], is_online: true, skills: ["Data Analytics", "Python", "UI/UX"],
    tags: ["Iqlim", "Onlayn"], deadline: inDays(9), bookmark_count: 54,
  }),
  opp({
    id: "o4", slug: "yosh-tadqiqotchilar-granti", type: "grant_local",
    title: "Yosh tadqiqotchilar uchun kichik grant",
    organization_name: "Ilm Ko'prigi Fondi (namuna)",
    summary: "Talabalar boshchiligidagi amaliy tadqiqot loyihalari uchun kichik moliyaviy ko'mak.",
    description: "Grant qishloq xo'jaligi, ekologiya va ijtimoiy fanlar bo'yicha talabalar tadqiqotlarini qo'llab-quvvatlaydi.",
    requirements: ["Ilmiy rahbar tavsiyasi", "Tadqiqot rejasi"], education_levels: ["bachelor", "master"],
    skills: ["Research", "Data Analytics"], tags: ["Tadqiqot"], deadline: inDays(21), city: "Samarqand", bookmark_count: 31,
  }),
  opp({
    id: "o5", slug: "startup-sprint-akselerator", type: "accelerator",
    title: "Startup Sprint — 10 haftalik akselerator",
    organization_name: "Chorsu Startap Markazi (namuna)",
    summary: "Erta bosqichdagi yosh asoschilar uchun mentorlik, demo-day va investorlar bilan uchrashuvlar.",
    description: "Dastur MVP bosqichidagi jamoalarga mahsulot, marketing va moliyaviy modelni mustahkamlashga yordam beradi.",
    requirements: ["Ishlaydigan prototip", "Kamida 2 asoschi"], skills: ["Business", "Product Management"],
    tags: ["Startap"], deadline: inDays(30), city: "Toshkent", is_sponsored: true, bookmark_count: 47,
  }),
  opp({
    id: "o6", slug: "data-analitika-bepul-kursi", type: "course",
    title: "Ma'lumotlar tahlili: bepul onlayn kurs",
    organization_name: "Ochiq Akademiya (namuna)",
    summary: "SQL, Excel va Python bilan ma'lumotlar tahlilini noldan o'rgatuvchi 8 haftalik kurs.",
    description: "Har hafta amaliy topshiriqlar va yakuniy loyiha.", is_online: true,
    skills: ["Data Analytics", "Python", "SQL"], tags: ["Bepul", "Onlayn"], deadline: inDays(40), bookmark_count: 203,
  }),
  opp({
    id: "o7", slug: "kiberxavfsizlik-ctf-tanlovi", type: "competition",
    title: "Talabalar CTF tanlovi",
    organization_name: "Raqamli Qalqon Klubi (namuna)",
    summary: "Kiberxavfsizlik bo'yicha jamoaviy Capture The Flag musobaqasi.",
    description: "Veb, kriptografiya va tarmoq bo'yicha topshiriqlar.", is_online: true,
    skills: ["Cybersecurity"], tags: ["CTF"], deadline: inDays(3), bookmark_count: 77,
  }),
  opp({
    id: "o8", slug: "jamoat-volontyorlik-dasturi", type: "volunteer",
    title: "Mahalla raqamli savodxonlik volontyorlari",
    organization_name: "Ezgu Qadam (namuna)",
    summary: "Keksalarga smartfon va onlayn xizmatlardan foydalanishni o'rgatuvchi volontyorlik.",
    description: "Haftasiga 4 soat, sertifikat beriladi.", city: "Namangan", tags: ["Volontyorlik"],
    deadline: inDays(18), bookmark_count: 12,
  }),
  opp({
    id: "o9", slug: "yoshlar-innovatsiya-konferensiyasi", type: "conference",
    title: "Yoshlar innovatsiya forumi",
    organization_name: "Innovatsion Yoshlar Ittifoqi (namuna)",
    summary: "Startaplar, ilm va texnologiya bo'yicha ma'ruzalar va networking kuni.",
    description: "Bir kunlik forum.", city: "Buxoro", tags: ["Forum"], deadline: inDays(-2), bookmark_count: 20,
  }),
];

export const demoChallenges: Challenge[] = [
  {
    id: "c1", slug: "responsive-landing", title: "Responsiv landing sahifa yarating",
    skill_category: "Programming", difficulty: "beginner",
    summary: "Berilgan maket asosida mobil va desktop uchun moslashuvchan sahifa.",
    description: "Kichik biznes uchun bitta sahifali sayt tayyorlang. Sahifa 360px dan 1440px gacha to'g'ri ko'rinishi kerak.",
    instructions: ["Semantik HTML ishlating", "Flexbox yoki Grid bilan layout quring", "Lighthouse accessibility ≥ 90", "GitHub Pages yoki Vercel'ga joylang"],
    expected_result: "Jonli havola va GitHub repozitoriy.",
    evaluation_criteria: [
      { key: "layout", label: "Layout va responsivlik", weight: 35, description: "Barcha o'lchamlarda buzilmaydi" },
      { key: "code", label: "Kod sifati", weight: 25, description: "Tushunarli, takrorlanmagan" },
      { key: "a11y", label: "Accessibility", weight: 20, description: "Kontrast, alt matnlar, klaviatura" },
      { key: "detail", label: "Dizaynga sodiqlik", weight: 20, description: "Bo'shliq, tipografiya" },
    ],
    resources: [{ label: "MDN — Responsive design", url: "https://developer.mozilla.org/en-US/docs/Learn/CSS/CSS_layout/Responsive_Design" }],
    estimated_hours: 6, deadline: null, is_sponsored: false, is_demo: true,
  },
  {
    id: "c2", slug: "rest-api-todo", title: "Autentifikatsiyali REST API",
    skill_category: "Programming", difficulty: "intermediate",
    summary: "Foydalanuvchilar va vazifalar uchun xavfsiz API.",
    description: "Node.js yoki Python'da ro'yxatdan o'tish, kirish va CRUD amallari bilan API yozing.",
    instructions: ["Parollarni hash qiling", "Input validatsiya", "Testlar yozing"],
    expected_result: "Repozitoriy + README + Postman kolleksiyasi.",
    evaluation_criteria: [
      { key: "security", label: "Xavfsizlik", weight: 35, description: "Hash, validatsiya, ruxsatlar" },
      { key: "design", label: "API dizayni", weight: 25, description: "REST qoidalari" },
      { key: "tests", label: "Testlar", weight: 20, description: "Asosiy holatlar qamrab olingan" },
      { key: "docs", label: "Hujjatlar", weight: 20, description: "README aniq" },
    ],
    resources: [{ label: "OWASP API Security Top 10", url: "https://owasp.org/API-Security/" }],
    estimated_hours: 12, deadline: null, is_sponsored: false, is_demo: true,
  },
  {
    id: "c3", slug: "mobile-onboarding-ux", title: "Mobil ilova uchun onboarding UX",
    skill_category: "UI/UX Design", difficulty: "intermediate",
    summary: "3–5 ekranli onboarding oqimi va asoslash.",
    description: "Ta'lim ilovasi uchun yangi foydalanuvchini kutib oluvchi oqim loyihalang.",
    instructions: ["Foydalanuvchi personasi", "Wireframe → hi-fi", "Prototip havolasi"],
    expected_result: "Figma havolasi va 1 sahifali asoslash.",
    evaluation_criteria: [
      { key: "research", label: "Foydalanuvchini tushunish", weight: 30, description: "" },
      { key: "flow", label: "Oqim mantig'i", weight: 30, description: "" },
      { key: "visual", label: "Vizual sifat", weight: 25, description: "" },
      { key: "story", label: "Taqdimot", weight: 15, description: "" },
    ],
    resources: [], estimated_hours: 8, deadline: null, is_sponsored: false, is_demo: true,
  },
  {
    id: "c4", slug: "sales-dashboard-analysis", title: "Savdo ma'lumotlari tahlili",
    skill_category: "Data Analytics", difficulty: "beginner",
    summary: "Sintetik savdo jadvalidan 5 ta asosiy xulosa chiqaring.",
    description: "Berilgan CSV asosida trendlar, mavsumiylik va eng yaxshi mahsulotlarni toping.",
    instructions: ["Ma'lumotni tozalang", "3 ta grafik", "Xulosalar"], expected_result: "Notebook yoki PDF hisobot.",
    evaluation_criteria: [
      { key: "cleaning", label: "Tozalash", weight: 25, description: "" },
      { key: "insight", label: "Xulosalar", weight: 40, description: "" },
      { key: "viz", label: "Vizualizatsiya", weight: 35, description: "" },
    ],
    resources: [], estimated_hours: 5, deadline: null, is_sponsored: true, is_demo: true,
  },
  {
    id: "c5", slug: "phishing-awareness-brief", title: "Fishingdan himoya bo'yicha qo'llanma",
    skill_category: "Cybersecurity", difficulty: "beginner",
    summary: "Talabalar uchun 1 sahifali tushunarli qo'llanma.",
    description: "Fishing belgilarini aniqlash va himoyalanish bo'yicha amaliy qo'llanma yarating.",
    instructions: ["Real misollarni anonimlashtiring", "Tekshiruv ro'yxati"], expected_result: "PDF.",
    evaluation_criteria: [
      { key: "accuracy", label: "Aniqlik", weight: 40, description: "" },
      { key: "clarity", label: "Tushunarlilik", weight: 40, description: "" },
      { key: "design", label: "Dizayn", weight: 20, description: "" },
    ],
    resources: [], estimated_hours: 3, deadline: null, is_sponsored: false, is_demo: true,
  },
  {
    id: "c6", slug: "go-to-market-plan", title: "Startap uchun bozorga chiqish rejasi",
    skill_category: "Marketing", difficulty: "advanced",
    summary: "Mahalliy bozor uchun GTM strategiya.",
    description: "Tanlangan mahsulot uchun segmentlar, kanallar va 90 kunlik rejani yozing.",
    instructions: ["Segmentatsiya", "Kanallar va budjet", "KPI'lar"], expected_result: "Taqdimot yoki hujjat.",
    evaluation_criteria: [
      { key: "market", label: "Bozor tahlili", weight: 35, description: "" },
      { key: "plan", label: "Reja realligi", weight: 40, description: "" },
      { key: "metrics", label: "KPI", weight: 25, description: "" },
    ],
    resources: [], estimated_hours: 10, deadline: null, is_sponsored: false, is_demo: true,
  },
];

export const demoIdeas: Idea[] = [
  {
    id: "i1", author: { id: "u2", full_name: "Malika (demo)", avatar_url: null },
    title: "MahallaTutor", problem: "Viloyatlardagi maktab o'quvchilari sifatli repetitorlarni topishda qiynaladi va narxlar shaffof emas.",
    solution: "Talabalar-repetitorlarni yaqin atrofdagi o'quvchilar bilan bog'lovchi, reyting va xavfsiz to'lovli platforma.",
    audience: "8–11-sinf o'quvchilari va ota-onalar", category: "Education",
    description: null, required_skills: ["React Native", "Backend", "Marketing"], stage: "validation",
    team_roles: ["Backend Developer", "Marketing Specialist"], vote_count: 42, comment_count: 7,
    project_id: "p1", is_demo: true, created_at: ago(6),
  },
  {
    id: "i2", author: { id: "u3", full_name: "Jasur (demo)", avatar_url: null },
    title: "SuvSanoq", problem: "Fermerlar sug'orish suvini ortiqcha sarflaydi, tuproq namligi haqida ma'lumot yo'q.",
    solution: "Arzon namlik sensori va Telegram bot orqali sug'orish tavsiyalari.",
    audience: "Kichik fermer xo'jaliklari", category: "Environment",
    description: null, required_skills: ["IoT", "Python", "Agronomiya"], stage: "prototype",
    team_roles: ["Frontend Developer", "Researcher"], vote_count: 58, comment_count: 12,
    project_id: "p2", is_demo: true, created_at: ago(11),
  },
  {
    id: "i3", author: { id: DEMO_USER_ID, full_name: "Sardor Demo", avatar_url: null },
    title: "Portfolio Generator", problem: "Talabalar ishlarini ish beruvchilarga tushunarli ko'rsata olmaydi.",
    solution: "GitHub va Figma'dan avtomatik portfolio yig'uvchi vosita.",
    audience: "IT talabalari", category: "Technology",
    description: null, required_skills: ["Next.js", "UI/UX"], stage: "idea",
    team_roles: ["UI/UX Designer"], vote_count: 9, comment_count: 1, project_id: null, is_demo: true, created_at: ago(2),
  },
  {
    id: "i4", author: { id: "u4", full_name: "Nodira (demo)", avatar_url: null },
    title: "Ochiq Kutubxona", problem: "Kichik shaharlarda o'zbek tilidagi zamonaviy kitoblar kam.",
    solution: "Kitob almashish va audio-kitob ovoz berish volontyorlari tarmog'i.",
    audience: "Yoshlar va maktablar", category: "Community",
    description: null, required_skills: ["Community management", "Audio"], stage: "research",
    team_roles: ["Product Manager"], vote_count: 23, comment_count: 4, project_id: null, is_demo: true, created_at: ago(15),
  },
];

export const demoProjects: Project[] = [
  {
    id: "p1", idea_id: "i1", name: "MahallaTutor", summary: "Repetitorlar platformasi MVP", stage: "validation", progress: 38,
    owner_id: "u2",
    members: [
      { user_id: "u2", full_name: "Malika (demo)", role: "owner", title: "Product" },
      { user_id: DEMO_USER_ID, full_name: "Sardor Demo", role: "member", title: "Frontend Developer" },
    ],
    milestones: [
      { title: "20 ta o'quvchi bilan suhbat", due: inDays(-5), done: true },
      { title: "Klikli prototip", due: inDays(7), done: false },
      { title: "Pilot: 1 mahalla", due: inDays(30), done: false },
    ],
    resources: [{ label: "Figma", url: "https://figma.com" }],
    tasks: [
      { id: "t1", title: "Ro'yxatdan o'tish ekrani", status: "in_progress", assignee: "Sardor Demo", due_on: inDays(3) },
      { id: "t2", title: "Repetitor kartasi komponenti", status: "todo", assignee: null, due_on: inDays(6) },
      { id: "t3", title: "Intervyu natijalari xulosasi", status: "done", assignee: "Malika (demo)", due_on: null },
      { id: "t4", title: "Narxlash gipotezasi", status: "todo", assignee: "Malika (demo)", due_on: inDays(9) },
    ],
    is_demo: true,
  },
  {
    id: "p2", idea_id: "i2", name: "SuvSanoq", summary: "Namlik sensori + bot", stage: "prototype", progress: 55,
    owner_id: "u3",
    members: [{ user_id: "u3", full_name: "Jasur (demo)", role: "owner", title: "Hardware" }],
    milestones: [{ title: "Sensor prototipi", due: inDays(-10), done: true }, { title: "Dala sinovi", due: inDays(20), done: false }],
    resources: [], tasks: [], is_demo: true,
  },
];

export const demoNotifications: Notification[] = [
  { id: "n1", type: "deadline", title: "Muddat yaqin: Talabalar CTF tanlovi", body: "3 kun qoldi", link: "/opportunities/kiberxavfsizlik-ctf-tanlovi", read_at: null, created_at: ago(0.1) },
  { id: "n2", type: "opportunity_match", title: "Siz uchun yangi imkoniyat", body: "Frontend dasturchi — yozgi amaliyot", link: "/opportunities/frontend-amaliyot-dasturi", read_at: null, created_at: ago(0.5) },
  { id: "n3", type: "team_application", title: "MahallaTutor jamoasiga qabul qilindingiz", body: "Frontend Developer", link: "/ideas/i1", read_at: ago(1), created_at: ago(2) },
  { id: "n4", type: "roadmap_milestone", title: "Bosqich yakunlandi: Web asoslari", body: null, link: "/futuremap", read_at: ago(3), created_at: ago(4) },
];

export const demoActivity = [
  { day: "Du", value: 3 }, { day: "Se", value: 5 }, { day: "Ch", value: 2 },
  { day: "Pa", value: 6 }, { day: "Ju", value: 4 }, { day: "Sh", value: 1 }, { day: "Ya", value: 0 },
];

/* ── OPENLAB demo ─────────────────────────────────── */

export const demoResearch: ResearchProject[] = [
  {
    id: "r1", slug: "toshkent-havo-sifati-monitoringi", owner_id: "u5", owner_name: "Kamola (demo)",
    category: "environment", region_code: "UZ-TK",
    title: "Toshkent tumanlarida havo sifati bo'yicha fuqarolik monitoringi",
    problem: "Shahar tumanlari bo'yicha havo sifati ma'lumotlari jamoatchilik uchun tushunarli ko'rinishda kam taqdim etiladi.",
    research_question: "Ochiq PM2.5 o'lchovlari tumanlar va kun vaqti bo'yicha qanday farqlanadi?",
    objectives: ["Ochiq manbalardan ma'lumot yig'ish", "Vaqt qatorlarini tahlil qilish", "Tushunarli vizual hisobot"],
    methodology: "Ochiq API'lardan olingan ma'lumotlarni tozalash, soatlik o'rtacha va mavsumiy dekompozitsiya.",
    expected_outcomes: "Jamoatchilik uchun interaktiv hisobot.", required_skills: ["Python", "Data Analytics", "Vizualizatsiya"],
    open_roles: ["data_analyst", "designer"],
    data_sources: [{ label: "OpenAQ (ochiq platforma)", url: "https://openaq.org", license: "Manba sahifasidagi shartlarga qarang" }],
    timeline: [
      { title: "Ma'lumot yig'ish", due: inDays(-14), done: true },
      { title: "Tahlil", due: inDays(10), done: false },
      { title: "Hisobot", due: inDays(35), done: false },
    ],
    progress: 45, status: "active", involves_human_participants: false, consent_plan: null, published_results: null,
    members: [
      { user_id: "u5", full_name: "Kamola (demo)", role: "lead" },
      { user_id: DEMO_USER_ID, full_name: "Sardor Demo", role: "data_analyst" },
    ],
    is_demo: true, created_at: ago(20),
  },
  {
    id: "r2", slug: "fargona-tomchilatib-sugorish", owner_id: "u3", owner_name: "Jasur (demo)",
    category: "agriculture", region_code: "UZ-FA",
    title: "Farg'ona vodiysida tomchilatib sug'orishga o'tish omillari",
    problem: "Kichik fermerlar suv tejovchi texnologiyalarni sekin qabul qiladi; sabablari yetarli o'rganilmagan.",
    research_question: "Qaysi iqtisodiy va axborot omillari tomchilatib sug'orishni joriy qilishga ta'sir qiladi?",
    objectives: ["Fermerlar bilan so'rovnoma", "Xarajat-foyda modeli"],
    methodology: "Yarim tuzilgan intervyular va so'rovnoma; anonimlashtirilgan javoblar.",
    expected_outcomes: "Siyosat bo'yicha tavsiyalar qisqa hisoboti.", required_skills: ["Survey design", "Statistika", "Agronomiya"],
    open_roles: ["researcher", "student", "specialist"], data_sources: [],
    timeline: [{ title: "So'rovnoma dizayni", due: inDays(7), done: false }],
    progress: 15, status: "recruiting", involves_human_participants: true,
    consent_plan: "Har bir ishtirokchidan og'zaki va yozma rozilik olinadi; ism va telefon raqamlari saqlanmaydi, javoblar anonim kodlanadi.",
    published_results: null, members: [{ user_id: "u3", full_name: "Jasur (demo)", role: "lead" }], is_demo: true, created_at: ago(8),
  },
  {
    id: "r3", slug: "ozbek-tili-nlp-korpus", owner_id: "u6", owner_name: "Bekzod (demo)",
    category: "ai", region_code: "UZ-SA",
    title: "O'zbek tilidagi kichik matn korpusi va tasniflash modeli",
    problem: "O'zbek tili uchun ochiq litsenziyali belgilangan matn to'plamlari kam.",
    research_question: "Kichik belgilangan korpus bilan yangiliklar matnini qay darajada aniq tasniflash mumkin?",
    objectives: ["Litsenziyasi aniq matnlarni yig'ish", "Belgilash qo'llanmasi", "Bazaviy model"],
    methodology: "Faqat ochiq litsenziyali manbalar; ikki annotator bilan kelishuv koeffitsiyenti.",
    expected_outcomes: "Ochiq korpus va texnik hisobot.", required_skills: ["NLP", "Python", "Tilshunoslik"],
    open_roles: ["developer", "writer"], data_sources: [], timeline: [], progress: 70, status: "under_review",
    involves_human_participants: false, consent_plan: null, published_results: null,
    members: [{ user_id: "u6", full_name: "Bekzod (demo)", role: "lead" }], is_demo: true, created_at: ago(60),
  },
  {
    id: "r4", slug: "buxoro-quyosh-energiyasi-salohiyati", owner_id: "u7", owner_name: "Shahzod (demo)",
    category: "energy", region_code: "UZ-BU",
    title: "Buxoro maktablari tomlarida quyosh panellari salohiyati",
    problem: "Maktablarning energiya xarajatlari yuqori, tom maydoni esa ishlatilmaydi.",
    research_question: "Ochiq sun'iy yo'ldosh ma'lumotlari asosida qancha energiya ishlab chiqarish mumkin?",
    objectives: ["Ochiq insolyatsiya ma'lumotlari", "Hisob-kitob modeli"], methodology: "Ochiq PVGIS ma'lumotlari va oddiy model.",
    expected_outcomes: "Hisob-kitob vositasi.", required_skills: ["Engineering", "Excel"], open_roles: ["student"],
    data_sources: [{ label: "PVGIS (Yevropa Komissiyasi JRC)", url: "https://re.jrc.ec.europa.eu/pvg_tools/en/", license: "Manba shartlari" }],
    timeline: [], progress: 100, status: "published", involves_human_participants: false, consent_plan: null,
    published_results: "Hisobot OPENLAB kutubxonasida.", members: [{ user_id: "u7", full_name: "Shahzod (demo)", role: "lead" }],
    is_demo: true, created_at: ago(120),
  },
  {
    id: "r5", slug: "nukus-shahar-transporti", owner_id: "u8", owner_name: "Aziza (demo)",
    category: "urban", region_code: "UZ-QR",
    title: "Nukusda jamoat transporti kutish vaqtlari",
    problem: "Yo'lovchilar kutish vaqtlari haqida ma'lumotga ega emas.",
    research_question: "Talabalar marshrutlarida o'rtacha kutish vaqti qancha?",
    objectives: ["Ixtiyoriy kuzatuvlar", "Xarita"], methodology: "Ko'ngillilar kuzatuv jurnali; shaxsiy ma'lumot yig'ilmaydi.",
    expected_outcomes: "Ochiq jadval.", required_skills: ["GIS", "Data collection"], open_roles: ["student", "data_analyst"],
    data_sources: [], timeline: [], progress: 5, status: "proposed", involves_human_participants: false, consent_plan: null,
    published_results: null, members: [{ user_id: "u8", full_name: "Aziza (demo)", role: "lead" }], is_demo: true, created_at: ago(3),
  },
];

export const demoNotebook: Record<string, NotebookEntry[]> = {
  r1: [
    { id: "nb1", kind: "hypothesis", title: "Kechki soatlarda PM2.5 yuqoriroq", body: "Isitish mavsumida 19:00–23:00 oralig'ida konsentratsiya ko'tariladi deb taxmin qilamiz.", author_name: "Kamola (demo)", created_at: ago(18) },
    { id: "nb2", kind: "methodology", title: "Tozalash qoidalari", body: "Manfiy va 1000 µg/m³ dan katta qiymatlar chiqarib tashlanadi; bo'shliqlar interpolyatsiya qilinmaydi.", author_name: "Sardor Demo", created_at: ago(12) },
    { id: "nb3", kind: "observation", title: "Datchiklar orasida farq", body: "Ikki yaqin datchik o'rtasida tizimli siljish bor — kalibrovkani tekshirish kerak.", author_name: "Kamola (demo)", created_at: ago(4) },
  ],
};

const SYN = "Sintetik namuna — haqiqiy o'lchov emas";
export const demoDatasets: Dataset[] = [
  {
    id: "d1", slug: "sintetik-havo-sifati-namunasi", title: "Havo sifati: o'quv uchun sintetik namuna",
    description: `Vizualizatsiya laboratoriyasini sinash uchun yaratilgan sun'iy qiymatlar. ${SYN}.`,
    category: "environment", region_code: null, format: "csv", external_url: null,
    source_name: "NEXTGEN demo generatori", source_url: null, license: "CC0 (sintetik)", is_official: false, is_demo: true,
    row_count: 12, columns: ["oy", "pm25_namuna", "harorat_namuna"],
    sample_csv: "oy,pm25_namuna,harorat_namuna\nYan,62,1\nFev,55,4\nMar,41,11\nApr,30,17\nMay,24,23\nIyun,21,29\nIyul,22,32\nAvg,23,30\nSen,27,24\nOkt,38,16\nNoy,51,8\nDek,60,3",
    download_count: 14, created_at: ago(30),
  },
  {
    id: "d2", slug: "sintetik-fermer-sorovnomasi", title: "Fermer so'rovnomasi: sintetik anonim namuna",
    description: `Metodologiyani mashq qilish uchun sun'iy javoblar. Shaxsiy ma'lumot yo'q. ${SYN}.`,
    category: "agriculture", region_code: null, format: "csv", external_url: null,
    source_name: "NEXTGEN demo generatori", source_url: null, license: "CC0 (sintetik)", is_official: false, is_demo: true,
    row_count: 8, columns: ["hudud", "maydon_ga", "tomchi_ishlatadi", "suv_sarfi_indeks"],
    sample_csv: "hudud,maydon_ga,tomchi_ishlatadi,suv_sarfi_indeks\nA,2.5,ha,62\nA,1.2,yo'q,88\nB,4.0,ha,58\nB,0.8,yo'q,91\nC,3.1,ha,65\nC,1.9,yo'q,84\nD,2.2,ha,60\nD,1.0,yo'q,95",
    download_count: 6, created_at: ago(9),
  },
  {
    id: "d3", slug: "openaq-platformasi", title: "OpenAQ — ochiq havo sifati platformasi (tashqi havola)",
    description: "Dunyo bo'yicha ochiq havo sifati o'lchovlarini jamlovchi tashqi platforma. Ma'lumotlar NEXTGEN'da saqlanmaydi; foydalanish shartlari manbada.",
    category: "environment", region_code: null, format: "json", external_url: "https://openaq.org",
    source_name: "OpenAQ", source_url: "https://openaq.org", license: "Manba sahifasidagi shartlarga qarang",
    is_official: false, is_demo: false, row_count: null, columns: null, download_count: 0, created_at: ago(40),
  },
];

export const demoPublications: Publication[] = [
  {
    id: "pb1", slug: "buxoro-maktablari-quyosh-salohiyati", project_id: "r4", kind: "report",
    title: "Buxoro maktablari tomlarida quyosh energiyasi salohiyati: metodologik namuna",
    abstract: "Ushbu demo hisobot ochiq insolyatsiya ma'lumotlari asosida maktab tomlarida quyosh panellari ishlab chiqarishi mumkin bo'lgan energiyani taxminiy hisoblash metodologiyasini ko'rsatadi. Natijalar namunaviy bo'lib, haqiqiy loyiha uchun joyida o'lchov talab etiladi.",
    keywords: ["quyosh energiyasi", "maktablar", "PVGIS"], methodology: "Ochiq PVGIS kalkulyatori, standart panel parametrlari, sezgirlik tahlili.",
    results: "Demo: natijalar o'quv maqsadida keltirilgan.", references_list: ["PVGIS, European Commission JRC"],
    authors: ["Shahzod (demo)"], review: "mentor_reviewed", reviewer_name: "Dr. Ra'no (demo)", is_demo: true, published_at: ago(15),
  },
  {
    id: "pb2", slug: "ozbek-nlp-korpus-texnik-hisobot", project_id: "r3", kind: "documentation",
    title: "Kichik o'zbek tilidagi korpus: belgilash qo'llanmasi (qoralama)",
    abstract: "Belgilash toifalari, annotatorlar uchun ko'rsatmalar va kelishuv koeffitsiyentini hisoblash tartibi tavsiflangan demo hujjat. Mentor ko'rigidan o'tmagan.",
    keywords: ["NLP", "o'zbek tili", "korpus"], methodology: "Ikki annotator, Cohen kappa.", results: "Qoralama.",
    references_list: [], authors: ["Bekzod (demo)"], review: "unreviewed", reviewer_name: null, is_demo: true, published_at: ago(5),
  },
];

export const demoMentors: Mentor[] = [
  { user_id: "m1", full_name: "Dr. Ra'no (demo)", title: "Ekologiya fanlari bo'yicha mentor", affiliation: "Namuna universiteti",
    expertise: ["Ekologiya", "Statistika", "Ilmiy yozuv"], bio: "Demo mentor profili.", verified: true, accepting: true, is_demo: true },
  { user_id: "m2", full_name: "Timur (demo)", title: "Data Scientist", affiliation: "Namuna kompaniyasi",
    expertise: ["Machine Learning", "NLP", "Python"], bio: "Demo mentor profili.", verified: true, accepting: true, is_demo: true },
  { user_id: "m3", full_name: "Gulnoza (demo)", title: "Sotsiolog", affiliation: null,
    expertise: ["So'rovnoma dizayni", "Tadqiqot etikasi"], bio: "Demo profil — tasdiqlanmagan.", verified: false, accepting: true, is_demo: true },
];

export const demoResearchChallenges: ResearchChallenge[] = [
  { id: "rc1", slug: "havo-sifati-vizualizatsiya", title: "Havo sifati ma'lumotlarini tushunarli ko'rsating",
    org_name: "Yashil Kelajak Hamjamiyati (namuna)", category: "environment",
    brief: "Ochiq yoki sintetik ma'lumotdan foydalanib, maktab o'quvchilari tushunadigan vizual hisobot tayyorlang.",
    deliverables: ["3 ta grafik", "1 sahifali xulosa", "Manbalar ro'yxati"], team_allowed: true, max_team_size: 3, deadline: inDays(25), is_demo: true },
  { id: "rc2", slug: "jamoat-transporti-kuzatuvi", title: "Talabalar marshrutlarida jamoat transporti kuzatuvi",
    org_name: null, category: "urban",
    brief: "Ko'ngillilar kuzatuvi metodologiyasini ishlab chiqing (shaxsiy ma'lumotlarsiz).",
    deliverables: ["Kuzatuv shabloni", "Pilot natijalari"], team_allowed: true, max_team_size: 4, deadline: inDays(40), is_demo: true },
];
