import { BadgeCheck, CircleDashed, FlaskConical, Clock, Megaphone, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui";
import { daysUntil, formatDate } from "@/lib/utils";
import type { Verification } from "@/types";

export function VerificationBadge({ v, at }: { v: Verification; at?: string | null }) {
  if (v === "verified") return <Badge tone="brand" title={at ? `Oxirgi tekshiruv: ${formatDate(at)}` : undefined}><BadgeCheck className="h-3.5 w-3.5" />Tasdiqlangan</Badge>;
  if (v === "demo") return <Badge tone="amber" title="Ishlab chiqish uchun namunaviy e'lon — haqiqiy emas"><FlaskConical className="h-3.5 w-3.5" />Namuna</Badge>;
  return <Badge tone="neutral" title="Foydalanuvchi yuborgan, hali tekshirilmagan"><CircleDashed className="h-3.5 w-3.5" />Tasdiqlanmagan</Badge>;
}

export function DeadlineBadge({ date }: { date: string | null }) {
  const d = daysUntil(date);
  if (d === null) return <Badge tone="neutral"><Clock className="h-3.5 w-3.5" />Muddatsiz</Badge>;
  if (d < 0) return <Badge tone="neutral" className="line-through decoration-1">Muddati o'tgan</Badge>;
  if (d === 0) return <Badge tone="rose"><Clock className="h-3.5 w-3.5" />Bugun tugaydi</Badge>;
  if (d <= 7) return <Badge tone="rose"><Clock className="h-3.5 w-3.5" />{d} kun qoldi</Badge>;
  return <Badge tone="neutral"><Clock className="h-3.5 w-3.5" />{formatDate(date)}</Badge>;
}

export const SponsoredBadge = () => <Badge tone="violet"><Megaphone className="h-3.5 w-3.5" />Homiylik</Badge>;
export const DemoBadge = () => <Badge tone="amber"><FlaskConical className="h-3.5 w-3.5" />Demo</Badge>;
export const ReviewBadge = ({ state }: { state: "unreviewed" | "mentor_review_requested" | "mentor_reviewed" }) =>
  state === "mentor_reviewed" ? <Badge tone="brand"><ShieldCheck className="h-3.5 w-3.5" />Mentor ko'rigidan o'tgan</Badge>
  : state === "mentor_review_requested" ? <Badge tone="sky"><Clock className="h-3.5 w-3.5" />Ko'rik so'ralgan</Badge>
  : <Badge tone="neutral"><CircleDashed className="h-3.5 w-3.5" />Ko'rilmagan</Badge>;
