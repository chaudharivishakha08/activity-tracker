import { EmptyState } from "@/components/EmptyState";
import { TaskCard } from "@/components/TaskCard";
import { getTasksForViewer } from "@/lib/data";
import { requireRole } from "@/lib/session";

export default async function UserTasksPage() {
  const user = await requireRole("user");
  const tasks = await getTasksForViewer(user);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">My Tasks</h1>
        <p className="mt-1 text-sm text-slate-500">
          Review your assigned work, post progress, and ask questions.
        </p>
      </div>

      {tasks.length ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} href={`/user/tasks/${task.id}`} />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No tasks assigned"
          description="Once an admin assigns a task, it will show up here."
        />
      )}
    </div>
  );
}
