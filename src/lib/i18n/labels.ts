import type { ApplicationStatus, OpportunityType, ProjectStage, ResearchRole, ResearchStatus } from "@/types";

export const OPP_TYPES: { type: OpportunityType; label: string; icon: string }[] = [
  { type: "scholarship", label: "Stipendiyalar", icon: "GraduationCap" },
  { type: "grant_international", label: "Xalqaro grantlar", icon: "Globe" },
  { type: "grant_local", label: "Mahalliy grantlar", icon: "Landmark" },
  { type: "internship", label: "Amaliyotlar", icon: "Briefcase" },
  { type: "job", label: "Ish o'rinlari", icon: "Building2" },
  { type: "hackathon", label: "Xakatonlar", icon: "Code" },
  { type: "competition", label: "Tanlovlar", icon: "Trophy" },
  { type: "startup_program", label: "Startap dasturlari", icon: "Rocket" },
  { type: "accelerator", label: "Akseleratorlar", icon: "Gauge" },
  { type: "incubator", label: "Inkubatorlar", icon: "Sprout" },
  { type: "course", label: "Bepul kurslar", icon: "BookOpen" },
  { type: "volunteer", label: "Volontyorlik", icon: "HeartHandshake" },
  { type: "exchange", label: "Almashinuv", icon: "Plane" },
  { type: "research", label: "Tadqiqot", icon: "FlaskConical" },
  { type: "conference", label: "Konferensiyalar", icon: "Mic" },
  { type: "event", label: "Tadbirlar", icon: "Calendar" },
];
export const oppTypeLabel = (t: OpportunityType) => OPP_TYPES.find((x) => x.type === t)?.label ?? t;

export const APP_STATUSES: { value: ApplicationStatus; label: string; tone: string }[] = [
  { value: "saved", label: "Saqlangan", tone: "bg-slate-100 text-slate-700" },
  { value: "planning", label: "Topshirishni rejalashtiryapman", tone: "bg-sky-50 text-sky-700" },
  { value: "preparing", label: "Hujjat tayyorlayapman", tone: "bg-amber-50 text-amber-700" },
  { value: "applied", label: "Topshirdim", tone: "bg-brand-50 text-brand-700" },
  { value: "interview", label: "Suhbat", tone: "bg-violet-50 text-violet-700" },
  { value: "accepted", label: "Qabul qilindi", tone: "bg-emerald-100 text-emerald-800" },
  { value: "rejected", label: "Rad etildi", tone: "bg-rose-50 text-rose-700" },
  { value: "expired", label: "Muddati o'tdi", tone: "bg-slate-100 text-slate-500" },
];

export const STAGES: { value: ProjectStage; label: string }[] = [
  { value: "idea", label: "G'oya" }, { value: "research", label: "Tadqiqot" }, { value: "validation", label: "Validatsiya" },
  { value: "prototype", label: "Prototip" }, { value: "mvp", label: "MVP" }, { value: "development", label: "Ishlab chiqish" },
  { value: "launched", label: "Ishga tushgan" },
];
export const stageLabel = (s: ProjectStage) => STAGES.find((x) => x.value === s)?.label ?? s;

export const IDEA_CATEGORIES = ["Technology", "Education", "Healthcare", "Environment", "Social innovation", "Business",
  "Finance", "Artificial Intelligence", "Community", "Science"];
export const IDEA_CATEGORY_UZ: Record<string, string> = {
  Technology: "Texnologiya", Education: "Ta'lim", Healthcare: "Sog'liqni saqlash", Environment: "Ekologiya",
  "Social innovation": "Ijtimoiy innovatsiya", Business: "Biznes", Finance: "Moliya",
  "Artificial Intelligence": "Sun'iy intellekt", Community: "Hamjamiyat", Science: "Fan",
};
export const TEAM_ROLES = ["Frontend Developer", "Backend Developer", "UI/UX Designer", "Product Manager",
  "Marketing Specialist", "Business Analyst", "Researcher"];

export const SKILL_CATEGORIES = ["Programming", "Cybersecurity", "UI/UX Design", "Graphic Design", "Marketing", "Business",
  "Finance", "Data Analytics", "English", "Writing", "Engineering", "Research", "Project Management"];

export const LEVEL_LABEL = { beginner: "Boshlang'ich", intermediate: "O'rta", advanced: "Yuqori" } as const;

export const RESEARCH_CATEGORIES: { key: string; label: string }[] = [
  { key: "environment", label: "Ekologiya fanlari" }, { key: "ai", label: "Sun'iy intellekt" },
  { key: "cs", label: "Kompyuter fanlari" }, { key: "cyber_edu", label: "Kiberxavfsizlik ta'limi" },
  { key: "engineering", label: "Muhandislik" }, { key: "biology", label: "Biologiya" },
  { key: "agriculture", label: "Qishloq xo'jaligi" }, { key: "economics", label: "Iqtisodiyot" },
  { key: "sociology", label: "Sotsiologiya" }, { key: "linguistics", label: "Tilshunoslik" },
  { key: "urban", label: "Shaharsozlik" }, { key: "public_health", label: "Jamoat salomatligi" },
  { key: "energy", label: "Energetika" }, { key: "climate", label: "Iqlim tadqiqoti" },
];
export const researchCategoryLabel = (k: string) => RESEARCH_CATEGORIES.find((c) => c.key === k)?.label ?? k;

export const RESEARCH_STATUS: { value: ResearchStatus; label: string; tone: string }[] = [
  { value: "proposed", label: "Taklif", tone: "bg-slate-100 text-slate-700" },
  { value: "recruiting", label: "Jamoa yig'ilmoqda", tone: "bg-sky-50 text-sky-700" },
  { value: "active", label: "Faol", tone: "bg-brand-50 text-brand-700" },
  { value: "under_review", label: "Ko'rib chiqilmoqda", tone: "bg-amber-50 text-amber-700" },
  { value: "completed", label: "Yakunlangan", tone: "bg-violet-50 text-violet-700" },
  { value: "published", label: "Nashr etilgan", tone: "bg-emerald-100 text-emerald-800" },
];
export const RESEARCH_ROLES: { value: ResearchRole; label: string }[] = [
  { value: "lead", label: "Loyiha rahbari" }, { value: "researcher", label: "Tadqiqotchi" },
  { value: "data_analyst", label: "Ma'lumotlar tahlilchisi" }, { value: "developer", label: "Dasturchi" },
  { value: "designer", label: "Dizayner" }, { value: "writer", label: "Ilmiy muallif" },
  { value: "student", label: "Talaba" }, { value: "specialist", label: "Soha mutaxassisi" },
];
export const researchRoleLabel = (r: ResearchRole) => RESEARCH_ROLES.find((x) => x.value === r)?.label ?? r;

export const REGIONS = [
  { code: "UZ-TK", name: "Toshkent shahri", capital: "Toshkent", lat: 41.2995, lng: 69.2401 },
  { code: "UZ-TO", name: "Toshkent viloyati", capital: "Nurafshon", lat: 41.04, lng: 69.358 },
  { code: "UZ-AN", name: "Andijon viloyati", capital: "Andijon", lat: 40.7821, lng: 72.3442 },
  { code: "UZ-FA", name: "Farg'ona viloyati", capital: "Farg'ona", lat: 40.3842, lng: 71.7843 },
  { code: "UZ-NG", name: "Namangan viloyati", capital: "Namangan", lat: 40.9983, lng: 71.6726 },
  { code: "UZ-SA", name: "Samarqand viloyati", capital: "Samarqand", lat: 39.6542, lng: 66.9597 },
  { code: "UZ-BU", name: "Buxoro viloyati", capital: "Buxoro", lat: 39.7681, lng: 64.4556 },
  { code: "UZ-NW", name: "Navoiy viloyati", capital: "Navoiy", lat: 40.0844, lng: 65.3792 },
  { code: "UZ-QA", name: "Qashqadaryo viloyati", capital: "Qarshi", lat: 38.8606, lng: 65.7891 },
  { code: "UZ-SU", name: "Surxondaryo viloyati", capital: "Termiz", lat: 37.2242, lng: 67.2783 },
  { code: "UZ-JI", name: "Jizzax viloyati", capital: "Jizzax", lat: 40.1158, lng: 67.8422 },
  { code: "UZ-SI", name: "Sirdaryo viloyati", capital: "Guliston", lat: 40.4897, lng: 68.7842 },
  { code: "UZ-XO", name: "Xorazm viloyati", capital: "Urganch", lat: 41.55, lng: 60.6333 },
  { code: "UZ-QR", name: "Qoraqalpog'iston Respublikasi", capital: "Nukus", lat: 42.46, lng: 59.61 },
];
export const regionName = (c: string | null) => REGIONS.find((r) => r.code === c)?.name ?? "—";
