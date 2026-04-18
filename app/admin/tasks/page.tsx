import { AdminTasksBoard } from "@/components/AdminTasksBoard";
import { getStudentUsers, getTasksForViewer } from "@/lib/data";
import { requireRole } from "@/lib/session";

export default async function AdminTasksPage() {
  const admin = await requireRole("admin");
  const [tasks, users] = await Promise.all([
    getTasksForViewer(admin),
    getStudentUsers(),
  ]);

  return <AdminTasksBoard tasks={tasks} users={users} />;
}
