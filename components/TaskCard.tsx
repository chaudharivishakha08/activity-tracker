import Link from "next/link";

import { ArrowRightIcon } from "@/components/ui/Icons";
import { Card } from "@/components/ui/Card";
import { formatDate } from "@/lib/utils";
import type { TaskSummary } from "@/types";

export function TaskCard({
  task,
  href,
  showStudent = false,
}: {
  task: TaskSummary;
  href: string;
  showStudent?: boolean;
}) {
  return (
    <Card className="overflow-hidden p-5 sm:p-6">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="mb-3 inline-flex rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">
              Task
            </div>
            <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">{task.title}</h2>
            <p className="mt-1 text-sm text-slate-500">
              Created {formatDate(task.createdAt)}
            </p>
          </div>
          <Link
            href={href}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 transition hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900"
            aria-label={`Open ${task.title}`}
          >
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </div>

        <p className="line-clamp-4 text-sm leading-7 text-slate-600">
          {task.description}
        </p>

        <div className="flex flex-wrap gap-2 text-xs text-slate-500">
          <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5">
            Assigned to {task.assignedTo.name}
          </span>
          {showStudent ? (
            <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5">
              By {task.createdBy.name}
            </span>
          ) : null}
        </div>
      </div>
    </Card>
  );
}
