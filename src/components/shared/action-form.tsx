"use client";
import * as React from "react";
import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { useActionToast } from "@/components/ui/toast";
import { Button } from "@/components/ui";
import type { ActionResult } from "@/types";

const FieldErrors = React.createContext<Record<string, string>>({});
export const useFieldError = (name: string) => React.useContext(FieldErrors)[name];

export function FieldError({ name }: { name: string }) {
  const e = useFieldError(name);
  return e ? <p className="mt-1 text-sm text-rose-600" role="alert">{e}</p> : null;
}

/** Form bound to a server action returning ActionResult. Shows truthful toasts and inline field errors. */
export function ActionForm({ action, children, submitLabel, className, redirectTo, resetOnSuccess, footer }: {
  action: (prev: unknown, fd: FormData) => Promise<ActionResult<unknown>>;
  children: React.ReactNode; submitLabel: string; className?: string; redirectTo?: string; resetOnSuccess?: boolean; footer?: React.ReactNode;
}) {
  const show = useActionToast();
  const router = useRouter();
  const ref = React.useRef<HTMLFormElement>(null);
  const [state, formAction, pending] = useActionState(async (prev: unknown, fd: FormData) => {
    const r = await action(prev, fd);
    show(r);
    if (r.ok) { if (resetOnSuccess) ref.current?.reset(); if (redirectTo) router.push(redirectTo); else router.refresh(); }
    return r;
  }, null as ActionResult<unknown> | null);
  const errs = state && !state.ok ? state.fieldErrors ?? {} : {};
  return (
    <FieldErrors.Provider value={errs}>
      <form ref={ref} action={formAction} className={className} noValidate>
        {children}
        <div className="flex items-center justify-end gap-3 pt-2">{footer}<Button type="submit" loading={pending}>{submitLabel}</Button></div>
      </form>
    </FieldErrors.Provider>
  );
}
