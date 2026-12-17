/**
 * Rule-based FUTUREMAP generator. Used when no AI key is configured (and as the AI fallback).
 * Resources are real, free, well-known learning sites.
 */
import type { Level, Roadmap, RoadmapStage } from "@/types";

type T = { title: string; kind: RoadmapStage["tasks"][number]["kind"]; url?: string };
type S = { title: string; description: string; skills: string[]; weeks: number; level: Level; tasks: T[] };

export const GOALS: { key: string; title: string; icon: string }[] = [
  { key: "software_engineer", title: "Dasturiy muhandis bo'lish", icon: "Code2" },
  { key: "cybersecurity", title: "Kiberxavfsizlik mutaxassisi", icon: "ShieldCheck" },
  { key: "designer", title: "Dizayner bo'lish", icon: "PenTool" },
  { key: "business", title: "Biznes boshlash", icon: "Rocket" },
  { key: "data_analyst", title: "Ma'lumotlar tahlilchisi", icon: "BarChart3" },
  { key: "study_abroad", title: "Xorijda o'qish", icon: "Plane" },
  { key: "scholarship", title: "Stipendiya yutish", icon: "GraduationCap" },
  { key: "researcher", title: "Tadqiqotchi bo'lish", icon: "FlaskConical" },
  { key: "internship", title: "Amaliyot topish", icon: "Briefcase" },
  { key: "portfolio", title: "Professional portfolio", icon: "FolderKanban" },
];

const T: Record<string, S[]> = {
  software_engineer: [
    { title: "Web asoslari", description: "HTML, CSS va brauzer qanday ishlashini tushunish.", skills: ["HTML", "CSS", "Git"], weeks: 4, level: "beginner",
      tasks: [{ title: "MDN: HTML va CSS asoslari", kind: "learn", url: "https://developer.mozilla.org/en-US/docs/Learn" },
        { title: "Git va GitHub bilan tanishish", kind: "learn", url: "https://docs.github.com/en/get-started" },
        { title: "PROOFIT: Responsiv landing sahifa", kind: "practice" }] },
    { title: "JavaScript va dasturlash tafakkuri", description: "Til asoslari, DOM, asinxronlik.", skills: ["JavaScript"], weeks: 6, level: "beginner",
      tasks: [{ title: "javascript.info — asosiy bo'lim", kind: "learn", url: "https://javascript.info" },
        { title: "50 ta algoritmik masala", kind: "practice", url: "https://leetcode.com" },
        { title: "Kichik interaktiv loyiha", kind: "milestone" }] },
    { title: "Frontend freymvork", description: "React, komponentlar, holat boshqaruvi.", skills: ["React", "TypeScript"], weeks: 6, level: "intermediate",
      tasks: [{ title: "react.dev — Learn", kind: "learn", url: "https://react.dev/learn" },
        { title: "TypeScript Handbook", kind: "learn", url: "https://www.typescriptlang.org/docs/handbook/intro.html" },
        { title: "IDEA FACTORY loyihasiga frontend sifatida qo'shiling", kind: "practice" }] },
    { title: "Backend va ma'lumotlar bazasi", description: "API, SQL, autentifikatsiya.", skills: ["SQL", "Node.js"], weeks: 6, level: "intermediate",
      tasks: [{ title: "PostgreSQL tutorial", kind: "learn", url: "https://www.postgresqltutorial.com" },
        { title: "PROOFIT: Autentifikatsiyali REST API", kind: "practice" }] },
    { title: "Amaliyot va birinchi ish", description: "Portfolio, rezyume, amaliyotlarga topshirish.", skills: ["Portfolio"], weeks: 4, level: "advanced",
      tasks: [{ title: "Portfolioni ommaviy qilish", kind: "milestone" },
        { title: "3 ta amaliyotga ariza", kind: "opportunity" }] },
  ],
  cybersecurity: [
    { title: "Tarmoq va OS asoslari", description: "TCP/IP, Linux buyruqlari.", skills: ["Networking", "Linux"], weeks: 5, level: "beginner",
      tasks: [{ title: "Linux Journey", kind: "learn", url: "https://linuxjourney.com" }, { title: "OverTheWire: Bandit", kind: "practice", url: "https://overthewire.org/wargames/bandit/" }] },
    { title: "Veb xavfsizlik", description: "OWASP Top 10, zaifliklar turlari.", skills: ["Web security"], weeks: 6, level: "intermediate",
      tasks: [{ title: "PortSwigger Web Security Academy", kind: "learn", url: "https://portswigger.net/web-security" }, { title: "PROOFIT: Fishingdan himoya qo'llanmasi", kind: "practice" }] },
    { title: "CTF va amaliyot", description: "Jamoaviy musobaqalar.", skills: ["CTF"], weeks: 6, level: "advanced",
      tasks: [{ title: "picoCTF mashqlari", kind: "practice", url: "https://picoctf.org" }, { title: "CTF tanloviga qatnashish", kind: "opportunity" }] },
  ],
  designer: [
    { title: "Dizayn asoslari", description: "Kompozitsiya, rang, tipografiya.", skills: ["Visual design"], weeks: 4, level: "beginner",
      tasks: [{ title: "Figma Learn", kind: "learn", url: "https://help.figma.com/hc/en-us/categories/360002051613" }, { title: "10 ta mashq-ekran", kind: "practice" }] },
    { title: "UX jarayoni", description: "Tadqiqot, wireframe, prototip.", skills: ["UX research", "Prototyping"], weeks: 6, level: "intermediate",
      tasks: [{ title: "PROOFIT: Mobil onboarding UX", kind: "practice" }, { title: "Usability test o'tkazish", kind: "milestone" }] },
    { title: "Portfolio va keys-stadilar", description: "3 ta chuqur keys.", skills: ["Storytelling"], weeks: 4, level: "advanced",
      tasks: [{ title: "Keys-stadi yozish", kind: "milestone" }, { title: "Dizayn amaliyotiga ariza", kind: "opportunity" }] },
  ],
  data_analyst: [
    { title: "Excel va statistika", description: "Jadval, formulalar, tavsifiy statistika.", skills: ["Excel", "Statistics"], weeks: 4, level: "beginner",
      tasks: [{ title: "Khan Academy: Statistics", kind: "learn", url: "https://www.khanacademy.org/math/statistics-probability" }, { title: "OPENLAB: Vizualizatsiya laboratoriyasida birinchi grafik", kind: "research" }] },
    { title: "SQL va Python", description: "So'rovlar, pandas.", skills: ["SQL", "Python"], weeks: 6, level: "intermediate",
      tasks: [{ title: "SQLBolt", kind: "learn", url: "https://sqlbolt.com" }, { title: "Kaggle Learn: Pandas", kind: "learn", url: "https://www.kaggle.com/learn/pandas" }, { title: "PROOFIT: Savdo ma'lumotlari tahlili", kind: "practice" }] },
    { title: "Haqiqiy tadqiqotga qo'shilish", description: "OPENLAB loyihasida tahlilchi sifatida.", skills: ["Data storytelling"], weeks: 6, level: "advanced",
      tasks: [{ title: "OPENLAB loyihasiga qo'shilish", kind: "research" }, { title: "Hisobot nashr qilish", kind: "milestone" }] },
  ],
  business: [
    { title: "Muammo va mijoz", description: "Muammoni tasdiqlash.", skills: ["Customer discovery"], weeks: 3, level: "beginner",
      tasks: [{ title: "Y Combinator Startup School", kind: "learn", url: "https://www.startupschool.org" }, { title: "15 ta mijoz suhbati", kind: "practice" }] },
    { title: "Prototip va MVP", description: "Eng kichik ishlaydigan mahsulot.", skills: ["Product"], weeks: 6, level: "intermediate",
      tasks: [{ title: "IDEA FACTORY'da g'oyani e'lon qilish", kind: "practice" }, { title: "Jamoa yig'ish", kind: "milestone" }] },
    { title: "Akselerator va moliya", description: "Birinchi foydalanuvchilar va dasturlar.", skills: ["Pitch"], weeks: 6, level: "advanced",
      tasks: [{ title: "PROOFIT: Bozorga chiqish rejasi", kind: "practice" }, { title: "Akseleratorga ariza", kind: "opportunity" }] },
  ],
  researcher: [
    { title: "Ilmiy metod asoslari", description: "Savol, gipoteza, metodologiya.", skills: ["Research methods"], weeks: 4, level: "beginner",
      tasks: [{ title: "OPENLAB: Mas'uliyatli tadqiqot qoidalari", kind: "learn" }, { title: "Notebook'da birinchi gipoteza", kind: "research" }] },
    { title: "Ma'lumot bilan ishlash", description: "Ochiq ma'lumotlar, statistika.", skills: ["Statistics", "Data"], weeks: 6, level: "intermediate",
      tasks: [{ title: "Open Data markazidan dataset tanlash", kind: "research" }, { title: "Vizualizatsiya laboratoriyasida tahlil", kind: "practice" }] },
    { title: "Jamoaviy tadqiqot va nashr", description: "Loyihaga qo'shilish, mentor ko'rigi.", skills: ["Scientific writing"], weeks: 8, level: "advanced",
      tasks: [{ title: "OPENLAB loyihasiga qo'shilish", kind: "research" }, { title: "Mentor ko'rigini so'rash", kind: "milestone" }, { title: "Tadqiqot grantiga ariza", kind: "opportunity" }] },
  ],
};
const generic = (title: string): S[] => [
  { title: "Asos", description: `${title} uchun kerakli bilimlarni aniqlash.`, skills: [], weeks: 3, level: "beginner",
    tasks: [{ title: "Maqsadga kerakli 5 ko'nikmani yozish", kind: "milestone" }, { title: "Bepul kurs tanlash", kind: "learn" }] },
  { title: "Amaliyot", description: "Amaliy topshiriqlar orqali isbotlash.", skills: [], weeks: 6, level: "intermediate",
    tasks: [{ title: "PROOFIT'da 2 ta topshiriq", kind: "practice" }, { title: "Portfolio'ga qo'shish", kind: "milestone" }] },
  { title: "Imkoniyat", description: "Real imkoniyatlarga topshirish.", skills: [], weeks: 4, level: "advanced",
    tasks: [{ title: "Mos imkoniyatlarni saqlash", kind: "opportunity" }, { title: "Kamida bitta arizani yakunlash", kind: "milestone" }] },
];
T.study_abroad = [
  { title: "Til va testlar", description: "IELTS/TOEFL, Duolingo English Test.", skills: ["English"], weeks: 10, level: "beginner",
    tasks: [{ title: "British Council LearnEnglish", kind: "learn", url: "https://learnenglish.britishcouncil.org" }, { title: "Sinov testi", kind: "milestone" }] },
  { title: "Universitet va dastur tanlash", description: "Qisqa ro'yxat, talablar.", skills: ["Research"], weeks: 4, level: "intermediate",
    tasks: [{ title: "8 ta dastur ro'yxati", kind: "milestone" }, { title: "Stipendiyalarni saqlash", kind: "opportunity" }] },
  { title: "Hujjatlar", description: "Motivatsion xat, tavsiyanomalar.", skills: ["Writing"], weeks: 6, level: "advanced",
    tasks: [{ title: "Motivatsion xat qoralamasi", kind: "practice" }, { title: "Arizalarni topshirish", kind: "milestone" }] },
];
T.scholarship = T.study_abroad;
T.internship = generic("Amaliyot topish");
T.portfolio = generic("Professional portfolio");

export function generateRoadmap(goalKey: string, level: Level, customTitle?: string): Omit<Roadmap, "id"> {
  const goal = GOALS.find((g) => g.key === goalKey);
  const title = customTitle?.trim() || goal?.title || "Shaxsiy maqsad";
  let stages = T[goalKey] ?? generic(title);
  // Skip foundation stages the user already knows
  if (level === "intermediate" && stages.length > 2 && stages[0].level === "beginner") stages = stages.slice(1);
  if (level === "advanced") stages = stages.filter((s) => s.level !== "beginner");
  if (stages.length === 0) stages = T[goalKey] ?? generic(title);
  const weeks = stages.reduce((n, s) => n + s.weeks, 0);
  return {
    goal_key: goalKey,
    title,
    objective: `${title} — bosqichma-bosqich reja`,
    starting_level: level,
    estimated_weeks: weeks,
    generated_by: "rules",
    stages: stages.map((s, i) => ({
      id: `s${i}`,
      position: i,
      title: s.title,
      description: s.description,
      skills: s.skills,
      estimated_weeks: s.weeks,
      tasks: s.tasks.map((t, j) => ({ id: `s${i}t${j}`, title: t.title, kind: t.kind, resource_url: t.url ?? null, completed_at: null })),
    })),
  };
}
