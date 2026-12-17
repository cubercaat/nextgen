import { FlaskConical } from "lucide-react";
import { OpenLabNav } from "@/features/openlab/subnav";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-5 flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-ink text-brand-300"><FlaskConical className="h-5 w-5" /></span>
        <div><p className="text-sm font-bold tracking-[0.12em]">OPENLAB</p><p className="text-xs text-ink-muted">Open Research & Innovation Platform · Ilm faqat laboratoriyada emas</p></div>
      </div>
      <OpenLabNav />
      {children}
    </div>
  );
}
