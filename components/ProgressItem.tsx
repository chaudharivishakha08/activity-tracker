import { FileIcon } from "@/components/ui/Icons";
import { Card } from "@/components/ui/Card";
import { formatDateTime } from "@/lib/utils";
import type { ProgressSummary } from "@/types";

export function ProgressItem({ item }: { item: ProgressSummary }) {
  return (
    <Card className="p-4 sm:p-5">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-slate-900">{item.user.name}</p>
            <p className="text-xs text-slate-500">{formatDateTime(item.createdAt)}</p>
          </div>
          {item.task ? (
            <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-600">
              {item.task.title}
            </span>
          ) : null}
        </div>
        <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700">
          {item.message}
        </p>
        {item.fileUrl ? (
          <a
            href={item.fileUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
          >
            <FileIcon className="h-4 w-4" />
            {item.fileName || "Attached file"}
          </a>
        ) : null}
      </div>
    </Card>
  );
}
