import Link from "next/link";

import { TaskDetailView } from "@/components/TaskDetailView";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { getTaskDetailForViewer, getStudentUsers } from "@/lib/data";
import { requireRole } from "@/lib/session";

export default async function AdminTaskDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await requireRole("admin");
  const { id } = await params;
  const [detail, users] = await Promise.all([
    getTaskDetailForViewer(id, admin),
    getStudentUsers(),
  ]);

  return (
    <div className="space-y-4">
      <Link
        href="/admin/tasks"
        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
        aria-label="Back to tasks"
      >
        <ArrowRightIcon className="h-4 w-4 rotate-180" />
      </Link>
      <TaskDetailView data={detail} mode="admin" users={users} />
    </div>
  );
}
