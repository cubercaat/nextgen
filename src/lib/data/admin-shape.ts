import type { Challenge } from "@/types";
export const shape = {
  opps: [] as { id: string; title: string; organization_name: string; official_url: string | null; created_at: string; status: string }[],
  reports: [] as { id: string; target_type: string; target_id: string; reason: string; details: string | null; created_at: string }[],
  submissions: [] as { id: string; challenge: Challenge; user_name: string; explanation: string; links: { kind: string; url: string }[]; created_at: string }[],
  datasets: [] as { id: string; title: string; source_name: string; license: string; contains_personal_data: boolean; created_at: string }[],
  mentors: [] as { user_id: string; full_name: string; title: string; credentials_url: string | null }[],
  orgs: [] as { id: string; name: string; type: string; website: string | null; created_at: string }[],
  users: [] as { id: string; full_name: string; role: string; status: string; created_at: string }[],
};
