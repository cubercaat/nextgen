import type { Profile } from "@/types";

/** A user's field ("yo'nalish"). Used to personalise live opportunities and news. */
export type Direction = "security" | "ai" | "dev" | "design" | "business" | "science" | "social";

export const DIRECTIONS: { key: Direction; label: string }[] = [
  { key: "security", label: "Kiberxavfsizlik" },
  { key: "ai", label: "Sun'iy intellekt va data" },
  { key: "dev", label: "Dasturlash" },
  { key: "design", label: "Dizayn" },
  { key: "business", label: "Biznes va startap" },
  { key: "science", label: "Fan va tadqiqot" },
  { key: "social", label: "Ta'lim va ijtimoiy" },
];

export const RULES: Record<Direction, RegExp> = {
  security: /cyber|security|xavfsiz|pentest|\bctf\b|infosec|malware|forensic|exploit|vulnerab|\bsoc\b|crta|oscp/i,
  ai: /\bai\b|a\.i\.|artificial|machine learning|\bml\b|deep learning|data|llm|neural|sun'iy|intellekt|nlp|computer vision|agent/i,
  dev: /develop|programm|software|code|coding|javascript|typescript|python|react|web|mobile|app\b|backend|frontend|dasturl|blockchain|open source|github/i,
  design: /design|figma|ui\b|ux\b|dizayn|creative|art\b|graphic|animation|game/i,
  business: /business|startup|entrepreneur|biznes|startap|founder|accelerat|incubat|fintech|marketing|leadership|economic/i,
  science: /science|research|physics|chemistry|biology|stem|tadqiqot|fan\b|phd|master|laborator|medic|health|climate/i,
  social: /education|social|youth|community|volunteer|ta'lim|ijtimoiy|policy|human rights|women|leadership|environment|ekolog/i,
};

const INTEREST_MAP: Record<string, Direction[]> = {
  technology: ["dev"], business: ["business"], design: ["design"], science: ["science"],
  education: ["social"], social: ["social"], environment: ["social", "science"], policy: ["social"],
};

/** Directions derived from what the user told us: skills, goals, headline and interests. */
export function directionsOf(p: Pick<Profile, "skills" | "goals" | "headline" | "interests" | "bio">): Direction[] {
  const text = [...(p.skills ?? []).map((s) => s.skill), ...(p.goals ?? []).map((g) => `${g.goal_key} ${g.title}`), p.headline ?? "", p.bio ?? ""].join(" ");
  const out = new Set<Direction>();
  // order matters: most specific first
  for (const d of ["security", "ai", "design", "business", "science", "dev", "social"] as Direction[]) if (RULES[d].test(text)) out.add(d);
  for (const i of p.interests ?? []) for (const d of INTEREST_MAP[i] ?? []) out.add(d);
  return [...out];
}

export function matchDirections(text: string): Direction[] {
  return (Object.keys(RULES) as Direction[]).filter((d) => RULES[d].test(text));
}
