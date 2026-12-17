"use client";
import * as React from "react";
import Link from "next/link";
import { useActionState } from "react";
import { Eye, EyeOff, Mail } from "lucide-react";
import { Button, Field } from "@/components/ui";
import { forgotPassword, resetPassword, signIn, signInWithGoogle, signUp, type AuthState } from "./actions";

function Alert({ state }: { state: AuthState }) {
  if (state?.error) return <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700" role="alert">{state.error}</div>;
  if (state?.message) return <div className="rounded-xl border border-brand-200 bg-brand-50 px-3.5 py-3 text-sm text-brand-800" role="status">{state.message}</div>;
  return null;
}

function PasswordInput({ name, id, autoComplete }: { name: string; id: string; autoComplete: string }) {
  const [show, setShow] = React.useState(false);
  return (
    <div className="relative">
      <input id={id} name={name} type={show ? "text" : "password"} autoComplete={autoComplete} required className="input pr-11" />
      <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-ink-faint hover:text-ink" aria-label="Parolni ko'rsatish">
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

function Google({ next, enabled }: { next?: string; enabled: boolean }) {
  if (!enabled) return null;
  return (
    <>
      <form action={signInWithGoogle}>
        <input type="hidden" name="next" value={next ?? ""} />
        <Button variant="secondary" className="w-full" type="submit">
          <svg viewBox="0 0 24 24" className="h-4 w-4"><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 7.9-2.9l-3.9-3c-1 .7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.6-4.9h-4v3.1A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.4 14.4a7.2 7.2 0 0 1 0-4.7V6.6h-4a12 12 0 0 0 0 10.9z"/><path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.4 6.6l4 3.1C6.3 6.9 8.9 4.8 12 4.8z"/></svg>
          Google bilan davom etish
        </Button>
      </form>
      <div className="my-5 flex items-center gap-3 text-xs text-ink-faint"><span className="h-px flex-1 bg-line" />yoki<span className="h-px flex-1 bg-line" /></div>
    </>
  );
}

export function LoginForm({ next, google }: { next?: string; google: boolean }) {
  const [state, action, pending] = useActionState(signIn, undefined);
  return (
    <div>
      <h1 className="text-[28px] font-semibold tracking-tight">Qaytganingizdan xursandmiz</h1>
      <p className="mb-7 mt-1.5 text-ink-muted">Hisobingizga kiring va davom eting.</p>
      <Google next={next} enabled={google} />
      <form action={action} className="space-y-4" noValidate>
        <input type="hidden" name="next" value={next ?? ""} />
        <Alert state={state} />
        <Field label="Email" htmlFor="email" error={state?.fieldErrors?.email}><input id="email" name="email" type="email" autoComplete="email" required className="input" /></Field>
        <Field label="Parol" htmlFor="password" error={state?.fieldErrors?.password}><PasswordInput id="password" name="password" autoComplete="current-password" /></Field>
        <div className="flex justify-end"><Link href="/forgot-password" className="text-sm font-medium text-brand-700 hover:underline">Parolni unutdingizmi?</Link></div>
        <Button type="submit" className="w-full" loading={pending}>Kirish</Button>
      </form>
      <p className="mt-6 text-center text-sm text-ink-muted">Hisobingiz yo'qmi? <Link href="/signup" className="font-semibold text-brand-700 hover:underline">Ro'yxatdan o'ting</Link></p>
    </div>
  );
}

export function SignupForm({ google }: { google: boolean }) {
  const [state, action, pending] = useActionState(signUp, undefined);
  return (
    <div>
      <h1 className="text-[28px] font-semibold tracking-tight">Bepul hisob yarating</h1>
      <p className="mb-7 mt-1.5 text-ink-muted">Yoshlar uchun NEXTGEN butunlay bepul.</p>
      <Google enabled={google} />
      <form action={action} className="space-y-4" noValidate>
        <Alert state={state} />
        <Field label="To'liq ism" htmlFor="full_name" error={state?.fieldErrors?.full_name}><input id="full_name" name="full_name" autoComplete="name" required className="input" /></Field>
        <Field label="Email" htmlFor="email" error={state?.fieldErrors?.email}><input id="email" name="email" type="email" autoComplete="email" required className="input" /></Field>
        <Field label="Parol" htmlFor="password" error={state?.fieldErrors?.password} hint="Kamida 8 belgi, harf va raqam"><PasswordInput id="password" name="password" autoComplete="new-password" /></Field>
        <label className="flex items-start gap-2.5 text-sm text-ink-muted">
          <input type="checkbox" name="terms" className="mt-0.5 h-4 w-4 rounded accent-brand-600" />
          <span><Link href="/help#terms" className="text-brand-700 underline">Foydalanish shartlari</Link> va <Link href="/help#privacy" className="text-brand-700 underline">maxfiylik siyosati</Link>ga roziman.</span>
        </label>
        {state?.fieldErrors?.terms && <p className="text-sm text-rose-600">{state.fieldErrors.terms}</p>}
        <Button type="submit" className="w-full" loading={pending}>Hisob yaratish</Button>
      </form>
      <p className="mt-6 text-center text-sm text-ink-muted">Hisobingiz bormi? <Link href="/login" className="font-semibold text-brand-700 hover:underline">Kirish</Link></p>
    </div>
  );
}

export function ForgotForm() {
  const [state, action, pending] = useActionState(forgotPassword, undefined);
  return (
    <div>
      <div className="mb-5 grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-700"><Mail /></div>
      <h1 className="text-[28px] font-semibold tracking-tight">Parolni tiklash</h1>
      <p className="mb-7 mt-1.5 text-ink-muted">Emailingizni kiriting — tiklash havolasini yuboramiz.</p>
      <form action={action} className="space-y-4">
        <Alert state={state} />
        <Field label="Email" htmlFor="email" error={state?.fieldErrors?.email}><input id="email" name="email" type="email" required className="input" /></Field>
        <Button type="submit" className="w-full" loading={pending}>Havolani yuborish</Button>
      </form>
      <p className="mt-6 text-center text-sm"><Link href="/login" className="font-medium text-brand-700 hover:underline">← Kirishga qaytish</Link></p>
    </div>
  );
}

export function ResetForm() {
  const [state, action, pending] = useActionState(resetPassword, undefined);
  return (
    <div>
      <h1 className="text-[28px] font-semibold tracking-tight">Yangi parol</h1>
      <p className="mb-7 mt-1.5 text-ink-muted">Hisobingiz uchun yangi parol o'rnating.</p>
      <form action={action} className="space-y-4">
        <Alert state={state} />
        <Field label="Yangi parol" htmlFor="password" error={state?.fieldErrors?.password}><PasswordInput id="password" name="password" autoComplete="new-password" /></Field>
        <Field label="Parolni takrorlang" htmlFor="confirm" error={state?.fieldErrors?.confirm}><PasswordInput id="confirm" name="confirm" autoComplete="new-password" /></Field>
        <Button type="submit" className="w-full" loading={pending}>Saqlash</Button>
      </form>
    </div>
  );
}
