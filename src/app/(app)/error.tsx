"use client";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui";
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="mx-auto mt-16 max-w-md text-center">
      <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-rose-50 text-rose-600"><AlertTriangle /></div>
      <h2 className="text-lg font-semibold">Sahifani yuklab bo'lmadi</h2>
      <p className="mt-1 text-sm text-ink-muted">Ulanishni tekshiring va qayta urinib ko'ring.</p>
      <Button className="mt-5" onClick={reset}>Qayta urinish</Button>
    </div>
  );
}
