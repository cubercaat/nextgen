/** Tasteful built-in covers (CSS only) — used when the user hasn't uploaded an image. */
export const COVER_PRESETS: Record<string, { label: string; css: string }> = {
  emerald: { label: "Zumrad", css: "radial-gradient(80% 120% at 85% 0%, #3DB592 0%, transparent 55%), radial-gradient(60% 90% at 10% 100%, #12A383 0%, transparent 60%), linear-gradient(135deg, #064F41, #03211C)" },
  aurora: { label: "Aurora", css: "radial-gradient(70% 100% at 20% 0%, #7FD4B8 0%, transparent 60%), radial-gradient(60% 100% at 90% 30%, #60A5FA 0%, transparent 60%), radial-gradient(50% 80% at 50% 100%, #A78BFA 0%, transparent 65%), linear-gradient(135deg, #0F172A, #111827)" },
  dusk: { label: "Shom", css: "radial-gradient(70% 120% at 80% 10%, #F59E0B 0%, transparent 55%), radial-gradient(70% 120% at 10% 90%, #EC4899 0%, transparent 60%), linear-gradient(135deg, #3B0764, #1E1B4B)" },
  sand: { label: "Qum", css: "radial-gradient(70% 100% at 85% 0%, #FDE68A 0%, transparent 55%), radial-gradient(60% 100% at 0% 100%, #FBCFE8 0%, transparent 60%), linear-gradient(135deg, #FFF7ED, #F5F5F4)" },
  ocean: { label: "Okean", css: "radial-gradient(70% 120% at 15% 0%, #22D3EE 0%, transparent 55%), radial-gradient(70% 110% at 95% 100%, #2563EB 0%, transparent 60%), linear-gradient(135deg, #0C4A6E, #082F49)" },
  graphite: { label: "Grafit", css: "repeating-linear-gradient(90deg, rgba(255,255,255,.05) 0 1px, transparent 1px 48px), repeating-linear-gradient(0deg, rgba(255,255,255,.05) 0 1px, transparent 1px 48px), radial-gradient(80% 120% at 80% 0%, #374151 0%, transparent 60%), linear-gradient(135deg, #111827, #030712)" },
};
export const DEFAULT_COVER = "preset:emerald";

export function coverStyle(cover: string | null | undefined): React.CSSProperties {
  const c = cover || DEFAULT_COVER;
  if (c.startsWith("preset:")) return { background: (COVER_PRESETS[c.slice(7)] ?? COVER_PRESETS.emerald).css };
  return { backgroundImage: `url("${c.replace(/"/g, "")}")`, backgroundSize: "cover", backgroundPosition: "center" };
}
