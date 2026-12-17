import { LoginForm } from "@/features/auth/forms";
import { googleAuthEnabled, isDemoMode } from "@/lib/env";
import { LinkButton } from "@/components/ui";
export const metadata = { title: "Kirish" };
export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <>
      {isDemoMode() && (
        <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <b>Demo rejim.</b> Supabase kalitlari kiritilmagan, shuning uchun kirish o'chirilgan.
          <LinkButton href="/dashboard" variant="secondary" size="sm" className="mt-3 w-full">Demo profil bilan ko'rish</LinkButton>
        </div>
      )}
      <LoginForm next={next} google={googleAuthEnabled()} />
    </>
  );
}
