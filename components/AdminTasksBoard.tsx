"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { EmptyState } from "@/components/EmptyState";
import { TaskCard } from "@/components/TaskCard";
import { useToast } from "@/components/ToastProvider";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import type { PersonSummary, TaskSummary } from "@/types";

export function AdminTasksBoard({
  tasks,
  users,
}: {
  tasks: TaskSummary[];
  users: PersonSummary[];
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">All Tasks</h1>
          <p className="mt-1 text-sm text-slate-500">
            Assign tasks, review progress, and answer student questions.
          </p>
        </div>
        <Button onClick={() => setOpen(true)}>Assign Task</Button>
      </div>

      {error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      {tasks.length ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              href={`/admin/tasks/${task.id}`}
              showStudent
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No tasks assigned yet"
          description="Create the first task to get your team started."
        />
      )}

      <Modal open={open} title="Assign Task" onClose={() => setOpen(false)}>
        <form
          className="space-y-4"
          action={(formData) => {
            setError("");
            startTransition(async () => {
              try {
                const response = await fetch("/api/tasks", {
                  method: "POST",
                  body: formData,
                });

                const result = (await response.json()) as { error?: string };

                if (!response.ok) {
                  throw new Error(result.error || "Unable to assign task.");
                }

                setOpen(false);
                showToast("Task assigned successfully.");
                router.refresh();
              } catch (caughtError) {
                setError(
                  caughtError instanceof Error
                    ? caughtError.message
                    : "Something went wrong.",
                );
              }
            });
          }}
        >
          <div className="space-y-2">
            <label
              htmlFor="assignedTo"
              className="text-sm font-medium text-slate-700"
            >
              Select user
            </label>
            <select
              id="assignedTo"
              name="assignedTo"
              required
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-900"
            >
              <option value="">Choose a user</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name} ({user.email})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="title" className="text-sm font-medium text-slate-700">
              Title
            </label>
            <input
              id="title"
              name="title"
              required
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-900"
              placeholder="Task title"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="description"
              className="text-sm font-medium text-slate-700"
            >
              Description
            </label>
            <textarea
              id="description"
              name="description"
              required
              rows={5}
              className="w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-900"
              placeholder="Task description"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="file" className="text-sm font-medium text-slate-700">
              Attachment
            </label>
            <input
              id="file"
              name="file"
              type="file"
              className="block w-full rounded-2xl border border-slate-300 px-4 py-3 text-sm text-slate-600"
            />
          </div>

          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? "Assigning..." : "Assign Task"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
