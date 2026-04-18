import Link from "next/link";

import { TaskDetailView } from "@/components/TaskDetailView";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { getTaskDetailForViewer } from "@/lib/data";
import { requireRole } from "@/lib/session";

export default async function UserTaskDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireRole("user");
  const { id } = await params;
  const detail = await getTaskDetailForViewer(id, user);

  return (
    <div className="space-y-4">
      <Link
        href="/user/tasks"
        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
        aria-label="Back to tasks"
      >
        <ArrowRightIcon className="h-4 w-4 rotate-180" />
      </Link>
      <TaskDetailView data={detail} mode="user" />
    </div>
  );
}
