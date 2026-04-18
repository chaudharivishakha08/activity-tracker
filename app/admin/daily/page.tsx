import { DailyOverviewTabs } from "@/components/DailyOverviewTabs";
import { getDailyOverview } from "@/lib/data";
import { requireRole } from "@/lib/session";

export default async function AdminDailyPage() {
  await requireRole("admin");
  const overview = await getDailyOverview();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Daily Overview</h1>
        <p className="mt-1 text-sm text-slate-500">
          Track today&apos;s progress updates and student questions across all tasks.
        </p>
      </div>

      <DailyOverviewTabs
        progressItems={overview.progressItems}
        questions={overview.questions}
      />
    </div>
  );
}
