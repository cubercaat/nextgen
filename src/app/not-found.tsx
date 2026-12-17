import { LinkButton } from "@/components/ui";
import { LogoMark } from "@/components/layout/logo";
export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center bg-canvas px-6 text-center">
      <div><LogoMark className="mx-auto mb-6 h-10 w-10" />
        <p className="eyebrow">404</p><h1 className="mt-2 text-2xl font-semibold">Sahifa topilmadi</h1>
        <p className="mt-2 text-ink-muted">Havola eskirgan yoki noto'g'ri bo'lishi mumkin.</p>
        <LinkButton href="/dashboard" className="mt-6">Bosh sahifaga</LinkButton></div>
    </div>
  );
}
