import { redirect } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { getViewer } from "@/lib/session";
import { getDict } from "@/lib/i18n/server";
import { listNotifications } from "@/lib/data/modules";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  if (!viewer.profile.onboarded) redirect("/onboarding");
  const [{ t, locale }, notes] = await Promise.all([getDict(), listNotifications(viewer.profile.id)]);
  return (
    <AppShell profile={viewer.profile} t={t} locale={locale} demo={viewer.demo} unread={notes.filter((n) => !n.read_at).length}>
      {children}
    </AppShell>
  );
}
