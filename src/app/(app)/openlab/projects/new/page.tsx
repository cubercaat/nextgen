import { Card } from "@/components/ui";
import { ResearchForm } from "@/features/openlab/research-form";
export const metadata = { title: "Yangi tadqiqot" };
export default function Page() {
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-semibold tracking-tight">Yangi tadqiqot loyihasi</h1>
      <p className="mb-6 mt-1 text-sm text-ink-muted">Aniq savol va ochiq metodologiya — ishonchli tadqiqot asosi.</p>
      <Card className="p-6"><ResearchForm /></Card>
    </div>
  );
}
