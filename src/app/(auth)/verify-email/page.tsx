import Link from "next/link";
import { MailCheck } from "lucide-react";
export const metadata = { title: "Emailni tasdiqlang" };
export default async function Page({ searchParams }: { searchParams: Promise<{ email?: string }> }) {
  const { email } = await searchParams;
  return (
    <div className="text-center">
      <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-700"><MailCheck className="h-7 w-7" /></div>
      <h1 className="text-[26px] font-semibold tracking-tight">Pochtangizni tekshiring</h1>
      <p className="mt-2 text-ink-muted">{email ? <><b className="text-ink">{email}</b> manziliga</> : "Emailingizga"} tasdiqlash havolasini yubordik. Havolani bosib, ro'yxatdan o'tishni yakunlang.</p>
      <p className="mt-6 text-sm text-ink-muted">Xat kelmadimi? Spam papkasini tekshiring yoki <Link href="/signup" className="font-medium text-brand-700 hover:underline">qayta urinib ko'ring</Link>.</p>
    </div>
  );
}
