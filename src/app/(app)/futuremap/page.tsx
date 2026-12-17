import { Map } from "lucide-react";
import { Badge, Card, PageHeader } from "@/components/ui";
import { RoadmapView } from "@/features/futuremap/roadmap-view";
import { GoalPicker } from "@/features/futuremap/goal-picker";
import { requireViewer } from "@/lib/session";
import { getActiveRoadmap } from "@/lib/data/modules";
import { aiEnabled } from "@/lib/env";

export const metadata = { title: "FUTUREMAP" };
export default async function Page() {
  const { profile } = await requireViewer();
  const roadmap = await getActiveRoadmap(profile.id);
  return (
    <>
      <PageHeader eyebrow={<Badge tone="brand"><Map className="h-3.5 w-3.5" />FUTUREMAP</Badge>} title={roadmap?.title ?? "Yo'l xaritangiz"}
        subtitle={roadmap ? `${roadmap.objective}. Bosqichni tanlang va vazifalarni belgilang.` : "Maqsad tanlang — bosqichma-bosqich reja tuzamiz."} />
      {roadmap && <RoadmapView roadmap={roadmap} />}
      <Card className="mt-6 p-6"><h2 className="font-semibold">{roadmap ? "Yangi maqsad" : "Maqsadni tanlang"}</h2>
        <p className="mb-5 mt-1 text-sm text-ink-muted">Boshlang'ich darajangizga qarab ba'zi asos bosqichlari o'tkazib yuboriladi.</p>
        <GoalPicker aiAvailable={aiEnabled()} current={roadmap?.goal_key} /></Card>
    </>
  );
}
