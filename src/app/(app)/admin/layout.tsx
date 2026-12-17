import { requireRole } from "@/lib/session";
// Server-side guard: the admin area never renders for non-staff (RLS also enforces it in the database).
export default async function Layout({ children }: { children: React.ReactNode }) {
  await requireRole(["admin", "moderator"]);
  return children;
}
