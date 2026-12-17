const uz = {
  brand: { slogan: "Kelajaging uchun barcha imkoniyatlar — bitta platformada.", sloganEn: "One platform. Unlimited possibilities." },
  nav: {
    overview: "Bosh sahifa", opportunities: "Imkoniyatlar", proofit: "Topshiriqlar", futuremap: "Yo'l xaritasi",
    ideas: "G'oyalar va jamoa", openlab: "Tadqiqot", community: "Hamjamiyat", portfolio: "Portfoliom", saved: "Saqlanganlar",
    messages: "Xabarlar", notifications: "Bildirishnomalar", settings: "Sozlamalar", help: "Yordam markazi",
    profile: "Profil", logout: "Chiqish", admin: "Admin panel", more: "Yana", search: "Qidiruv",
    sectionMain: "Asosiy", sectionModules: "Modullar", sectionYou: "Siz",
  },
  common: {
    search: "Imkoniyat, loyiha, tadqiqot qidiring…", save: "Saqlash", saved: "Saqlangan", cancel: "Bekor qilish",
    apply: "Qo'llash", clear: "Tozalash", viewAll: "Barchasi", back: "Orqaga", submit: "Yuborish", loading: "Yuklanmoqda…",
    continue: "Davom etish", demoBadge: "DEMO", demoMode: "Demo rejim", sponsored: "Homiylik", verified: "Tasdiqlangan",
    unverified: "Tasdiqlanmagan", demoContent: "Namunaviy kontent", expired: "Muddati o'tgan", daysLeft: "kun qoldi",
    today: "Bugun", online: "Onlayn", noResults: "Hech narsa topilmadi", tryOther: "Boshqa so'z yoki filtrlarni sinab ko'ring.",
    deadline: "Muddat", organization: "Tashkilot", location: "Joylashuv", newest: "Eng yangi", relevant: "Eng mos",
    deadlineSoon: "Muddati yaqin", popular: "Ommabop", all: "Hammasi", create: "Yaratish", edit: "Tahrirlash",
  },
  dashboard: {
    morning: "Xayrli tong", afternoon: "Xayrli kun", evening: "Xayrli kech",
    subtitle: "Keyingi imkoniyatingiz shu yerdan boshlanadi.",
    profileCompletion: "Profil to'liqligi", improve: "Tavsiyalarni yaxshilash uchun qo'shing:",
    statDiscovered: "Ko'rilgan imkoniyatlar", statSaved: "Saqlanganlar", statSkills: "Ko'nikmalar",
    statProjects: "Yakunlangan loyihalar", statRoadmap: "Yo'l xarita",
    recommended: "Siz uchun tavsiya", continueRoadmap: "Yo'l xaritangizni davom ettiring",
    proofitActivity: "Topshiriqlar", ideaActivity: "G'oyalar va jamoa", deadlines: "Yaqinlashayotgan muddatlar",
    weekly: "Haftalik faollik", openlab: "Tadqiqotlar",
  },
  landing: {
    navFeatures: "Imkoniyatlar", navHow: "Qanday ishlaydi", navPartners: "Hamkorlar uchun", navFaq: "Savollar",
    login: "Kirish", heroBadge: "O'zbekiston yoshlari uchun bepul ekotizim",
    heroTitle: "Kelajagingizda imkoniyatlar ko'proq.",
    heroSub: "Imkoniyatlarni toping, real ko'nikmalarni rivojlantiring, mazmunli loyihalar quring va orzularingizni haqiqatga aylantiring — barchasi bitta bepul platformada.",
    ctaPrimary: "Boshlash — bu bepul", ctaSecondary: "NEXTGEN bilan tanishing",
  },
};

export type Dict = typeof uz;
type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K] };

const ru: DeepPartial<Dict> = {
  brand: { slogan: "Все возможности для твоего будущего — на одной платформе." },
  nav: {
    overview: "Главная", opportunities: "Возможности", community: "Сообщество", portfolio: "Моё портфолио",
    saved: "Сохранённые", messages: "Сообщения", notifications: "Уведомления", settings: "Настройки",
    help: "Центр помощи", profile: "Профиль", logout: "Выйти", admin: "Админ-панель", more: "Ещё", search: "Поиск",
    sectionMain: "Основное", sectionModules: "Модули", sectionYou: "Вы",
  },
  common: { search: "Ищите возможности, проекты, исследования…", save: "Сохранить", saved: "Сохранено", viewAll: "Все",
    verified: "Проверено", unverified: "Не проверено", demoContent: "Демо-контент", expired: "Истёк", daysLeft: "дн. осталось",
    deadline: "Дедлайн", sponsored: "Спонсор", noResults: "Ничего не найдено" },
  dashboard: { morning: "Доброе утро", afternoon: "Добрый день", evening: "Добрый вечер",
    subtitle: "Ваша следующая возможность начинается здесь.", recommended: "Рекомендуем вам",
    deadlines: "Ближайшие дедлайны", weekly: "Активность за неделю" },
  landing: { login: "Войти", heroTitle: "В вашем будущем больше возможностей.", ctaPrimary: "Начать — это бесплатно",
    ctaSecondary: "Узнать о NEXTGEN" },
};

const en: DeepPartial<Dict> = {
  brand: { slogan: "One platform. Unlimited possibilities." },
  nav: {
    overview: "Overview", opportunities: "Opportunities", community: "Community", portfolio: "My Portfolio",
    saved: "Saved", messages: "Messages", notifications: "Notifications", settings: "Settings", help: "Help Center",
    profile: "Profile", logout: "Logout", admin: "Admin", more: "More", search: "Search",
    sectionMain: "Main", sectionModules: "Modules", sectionYou: "You",
  },
  common: { search: "Search opportunities, projects, research…", save: "Save", saved: "Saved", viewAll: "View all",
    verified: "Verified", unverified: "Unverified", demoContent: "Demo content", expired: "Expired", daysLeft: "days left",
    deadline: "Deadline", sponsored: "Sponsored", noResults: "Nothing found" },
  dashboard: { morning: "Good morning", afternoon: "Good afternoon", evening: "Good evening",
    subtitle: "Your next opportunity starts here.", recommended: "Recommended for you",
    deadlines: "Upcoming deadlines", weekly: "Weekly activity" },
  landing: { login: "Log in", heroTitle: "Your future has more possibilities.",
    heroSub: "Discover opportunities, develop real skills, build meaningful projects, and turn your ambitions into reality — all in one free platform.",
    ctaPrimary: "Get Started — It's Free", ctaSecondary: "Explore NEXTGEN" },
};

function merge<T>(base: T, over: DeepPartial<T> | undefined): T {
  if (!over) return base;
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [k, v] of Object.entries(over)) {
    const b = (base as Record<string, unknown>)[k];
    out[k] = v && typeof v === "object" && b && typeof b === "object" ? merge(b, v as never) : v;
  }
  return out as T;
}

export const dictionaries = { uz, ru: merge(uz, ru), en: merge(uz, en) };
