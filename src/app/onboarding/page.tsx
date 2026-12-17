import { redirect } from "next/navigation";
import { getViewer } from "@/lib/session";
import { OnboardingFlow } from "./onboarding-flow";
export const metadata = { title: "Profilni sozlash" };
export default async function Page() {
  const v = await getViewer();
  if (!v) redirect("/login");
  if (v.profile.onboarded && !v.demo) redirect("/dashboard");
  return <OnboardingFlow initialName={v.profile.full_name} demo={v.demo} />;
}
