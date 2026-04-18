"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { EmptyState } from "@/components/EmptyState";
import { ProgressItem } from "@/components/ProgressItem";
import { QuestionItem } from "@/components/QuestionItem";
import { useToast } from "@/components/ToastProvider";
import { IconButton } from "@/components/ui/IconButton";
import { EditIcon, TrashIcon } from "@/components/ui/Icons";
import { Modal } from "@/components/ui/Modal";
import { Tabs } from "@/components/ui/Tabs";
import type { QuestionSummary, ProgressSummary } from "@/types";

export function DailyOverviewTabs({
  progressItems,
  questions,
}: {
  progressItems: ProgressSummary[];
  questions: QuestionSummary[];
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [activeQuestion, setActiveQuestion] = useState<QuestionSummary | null>(null);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  async function submitJson(url: string, method: string, body?: object) {
    const response = await fetch(url, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const result = (await response.json()) as { error?: string };
    if (!response.ok) {
      throw new Error(result.error || "Request failed.");
    }
  }

  function handleAction(
    action: () => Promise<void>,
    onSuccess?: () => void,
    successMessage?: string,
  ) {
    setError("");
    startTransition(async () => {
      try {
        await action();
        onSuccess?.();
        if (successMessage) {
          showToast(successMessage);
        }
        router.refresh();
      } catch (caughtError) {
        setError(
          caughtError instanceof Error
            ? caughtError.message
            : "Something went wrong.",
        );
      }
    });
  }

  return (
    <div className="space-y-4">
      {error ? (
        <div className="rounded-[24px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <Tabs
        defaultTab="progress"
        items={[
          {
            id: "progress",
            label: "Today's Progress",
            content: progressItems.length ? (
              <div className="space-y-4">
                {progressItems.map((item) => (
                  <ProgressItem key={item.id} item={item} />
                ))}
              </div>
            ) : (
              <EmptyState
                title="No progress today"
                description="Today's progress updates will appear here."
              />
            ),
          },
          {
            id: "questions",
            label: "Today's Questions",
            content: questions.length ? (
              <div className="space-y-4">
                {questions.map((item) => (
                  <QuestionItem
                    key={item.id}
                    item={item}
                    answerAction={
                      <div className="flex items-center gap-2">
                        <IconButton
                          label={item.answer ? "Edit answer" : "Answer question"}
                          onClick={() => setActiveQuestion(item)}
                        >
                          <EditIcon className="h-4 w-4" />
                        </IconButton>
                        {item.answer ? (
                          <IconButton
                            label="Delete answer"
                            variant="danger"
                            onClick={() =>
                              handleAction(
                                async () => {
                                  await submitJson(
                                    `/api/questions/${item.id}/answer`,
                                    "DELETE",
                                  );
                                },
                                undefined,
                                "Answer deleted successfully.",
                              )
                            }
                            disabled={pending}
                          >
                            <TrashIcon className="h-4 w-4" />
                          </IconButton>
                        ) : null}
                      </div>
                    }
                  />
                ))}
              </div>
            ) : (
              <EmptyState
                title="No questions today"
                description="Questions asked today will appear here."
              />
            ),
          },
        ]}
      />

      <Modal
        open={Boolean(activeQuestion)}
        title={activeQuestion?.answer ? "Edit Answer" : "Answer Question"}
        onClose={() => setActiveQuestion(null)}
      >
        <form
          className="space-y-4"
          action={(formData) =>
            handleAction(
              async () => {
                await submitJson(
                  `/api/questions/${activeQuestion?.id}/answer`,
                  "PATCH",
                  {
                    answer: String(formData.get("answer") ?? ""),
                  },
                );
              },
              () => setActiveQuestion(null),
              activeQuestion?.answer
                ? "Answer updated successfully."
                : "Answer saved successfully.",
            )
          }
        >
          <textarea
            name="answer"
            required
            rows={5}
            defaultValue={activeQuestion?.answer ?? ""}
            className="w-full rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900"
          />
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setActiveQuestion(null)}
              className="rounded-full border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={pending}
              className="rounded-full bg-slate-950 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800 disabled:opacity-50"
            >
              {pending ? "Saving..." : "Save Answer"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
