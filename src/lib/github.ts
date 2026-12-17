import "server-only";

export interface GhRepo {
  full_name: string; name: string; html_url: string; description: string | null; homepage: string | null;
  language: string | null; stargazers_count: number; forks_count: number; topics: string[]; fork: boolean;
  archived: boolean; pushed_at: string;
}
export interface GhUser { login: string; name: string | null; avatar_url: string; bio: string | null; public_repos: number; followers: number; html_url: string }

const headers = () => ({
  Accept: "application/vnd.github+json",
  "User-Agent": "nextgen-portfolio",
  ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
});

export const validGithubUsername = (u: string) => /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/.test(u);

export async function fetchGithubUser(username: string): Promise<GhUser | null> {
  if (!validGithubUsername(username)) return null;
  const r = await fetch(`https://api.github.com/users/${username}`, { headers: headers(), next: { revalidate: 1800 } });
  return r.ok ? ((await r.json()) as GhUser) : null;
}

/** Public, non-fork repos, most recently pushed first. */
export async function fetchGithubRepos(username: string): Promise<{ repos: GhRepo[]; error?: string }> {
  if (!validGithubUsername(username)) return { repos: [], error: "GitHub username noto'g'ri" };
  const r = await fetch(`https://api.github.com/users/${username}/repos?per_page=100&sort=pushed&type=owner`, {
    headers: headers(), next: { revalidate: 1800 },
  });
  if (r.status === 404) return { repos: [], error: "Bunday GitHub foydalanuvchisi topilmadi" };
  if (r.status === 403 || r.status === 429) return { repos: [], error: "GitHub vaqtincha cheklov qo'ydi. Bir ozdan keyin qayta urinib ko'ring." };
  if (!r.ok) return { repos: [], error: "GitHub bilan bog'lanib bo'lmadi" };
  const all = (await r.json()) as GhRepo[];
  return { repos: all.filter((x) => !x.fork) };
}

export { LANG_COLORS } from "./lang-colors";
