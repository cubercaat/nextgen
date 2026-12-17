import { ShieldAlert } from "lucide-react";
import { Card } from "@/components/ui";
import { DatasetForm } from "@/features/openlab/dataset-form";
export const metadata = { title: "Dataset yuklash" };
export default function Page() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-semibold tracking-tight">Dataset yuklash</h1>
      <p className="mb-5 mt-1 text-sm text-ink-muted">CSV, XLSX, JSON yoki PDF · 25 MB gacha · yoki tashqi havola.</p>
      <div className="mb-5 flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800"><ShieldAlert className="h-5 w-5 shrink-0" />
        Faqat ulashishga huquqingiz bo'lgan ma'lumotlarni yuklang. O'ylab topilgan raqamlarni rasmiy yoki davlat ma'lumoti sifatida ko'rsatish taqiqlanadi.</div>
      <Card className="p-6"><DatasetForm /></Card>
    </div>
  );
}
