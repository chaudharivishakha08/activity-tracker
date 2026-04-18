import { Card } from "@/components/ui/Card";
import { formatDateTime } from "@/lib/utils";
import type { QuestionSummary } from "@/types";

export function QuestionItem({
  item,
  questionAction,
  answerAction,
}: {
  item: QuestionSummary;
  questionAction?: React.ReactNode;
  answerAction?: React.ReactNode;
}) {
  return (
    <Card className="p-4 sm:p-5">
      <div className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-slate-900">{item.askedBy.name}</p>
            <p className="text-xs text-slate-500">{formatDateTime(item.createdAt)}</p>
          </div>
          {questionAction}
        </div>
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
            Question
          </p>
          <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700">
            {item.question}
          </p>
        </div>
        <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-4">
          <div className="mb-2 flex flex-wrap items-start justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
              Answer
            </p>
            {answerAction}
          </div>
          <p className="whitespace-pre-wrap text-sm leading-7 text-slate-600">
            {item.answer || "Awaiting answer"}
          </p>
        </div>
      </div>
    </Card>
  );
}
