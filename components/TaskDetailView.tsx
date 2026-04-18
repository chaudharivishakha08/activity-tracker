"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { EmptyState } from "@/components/EmptyState";
import { InfoItem } from "@/components/InfoItem";
import { ProgressItem } from "@/components/ProgressItem";
import { QuestionItem } from "@/components/QuestionItem";
import { useToast } from "@/components/ToastProvider";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { IconButton } from "@/components/ui/IconButton";
import {
  EditIcon,
  FileIcon,
  MessageIcon,
  PlusIcon,
  TrashIcon,
} from "@/components/ui/Icons";
import { Modal } from "@/components/ui/Modal";
import { Tabs } from "@/components/ui/Tabs";
import { formatDateTime } from "@/lib/utils";
import type { PersonSummary, QuestionSummary, TaskDetailData } from "@/types";

type ModalKey =
  | "progress"
  | "question"
  | "editQuestion"
  | "info"
  | "answer"
  | "editTask"
  | null;

function SectionAction({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
    >
      <PlusIcon className="h-4 w-4" />
      {label}
    </button>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
      {children}
    </p>
  );
}

export function TaskDetailView({
  data,
  mode,
  users = [],
}: {
  data: TaskDetailData;
  mode: "user" | "admin";
  users?: PersonSummary[];
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [activeModal, setActiveModal] = useState<ModalKey>(null);
  const [activeQuestion, setActiveQuestion] = useState<QuestionSummary | null>(null);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  async function submitProgress(formData: FormData) {
    const response = await fetch("/api/progress", {
      method: "POST",
      body: formData,
    });
    const result = (await response.json()) as { error?: string };
    if (!response.ok) {
      throw new Error(result.error || "Unable to save progress.");
    }
  }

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

  async function submitTaskForm(formData: FormData) {
    const response = await fetch(`/api/tasks/${data.task.id}`, {
      method: "PATCH",
      body: formData,
    });
    const result = (await response.json()) as { error?: string };
    if (!response.ok) {
      throw new Error(result.error || "Unable to update task.");
    }
  }

  async function submitInfoForm(formData: FormData) {
    const response = await fetch(`/api/info/${data.task.id}`, {
      method: "POST",
      body: formData,
    });
    const result = (await response.json()) as { error?: string };
    if (!response.ok) {
      throw new Error(result.error || "Unable to save info.");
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

  function openQuestionModal(kind: "editQuestion" | "answer", question: QuestionSummary) {
    setActiveQuestion(question);
    setActiveModal(kind);
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {error ? (
        <div className="rounded-[24px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <Tabs
        items={[
          {
            id: "task",
            label: "Assigned Task",
            content: (
              <Card className="p-4 sm:p-5">
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-slate-500">
                      Assigned task
                    </div>
                    <div className="flex items-center gap-2">
                      {mode === "admin" ? (
                        <>
                          <IconButton
                            label="Edit task"
                            onClick={() => setActiveModal("editTask")}
                          >
                            <EditIcon className="h-4 w-4" />
                          </IconButton>
                          <IconButton
                            label="Delete task"
                            variant="danger"
                            onClick={() =>
                              handleAction(
                                async () => {
                                  await submitJson(`/api/tasks/${data.task.id}`, "DELETE");
                                  router.push("/admin/tasks");
                                },
                                undefined,
                                "Task deleted successfully.",
                              )
                            }
                            disabled={pending}
                          >
                            <TrashIcon className="h-4 w-4" />
                          </IconButton>
                        </>
                      ) : null}
                    </div>
                  </div>

                  <div>
                    <h1 className="text-xl font-semibold tracking-tight text-slate-950 sm:text-2xl">
                      {data.task.title}
                    </h1>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      {data.task.description}
                    </p>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div className="flex flex-wrap gap-2 text-xs">
                      <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-blue-700">
                        Assigned to {data.task.assignedTo.name}
                      </span>
                      <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-amber-700">
                        Created by {data.task.createdBy.name}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 sm:text-right">
                      {formatDateTime(data.task.createdAt)}
                    </div>
                  </div>

                  <div className="rounded-[24px] border border-slate-200 bg-slate-50 p-4">
                    <FieldLabel>Attachment</FieldLabel>
                    {data.task.fileUrl ? (
                      <a
                        href={data.task.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
                      >
                        <FileIcon className="h-4 w-4" />
                        {data.task.fileName || "Open file"}
                      </a>
                    ) : (
                      <p className="text-sm text-slate-500">No file attached.</p>
                    )}
                  </div>
                </div>
              </Card>
            ),
          },
          {
            id: "progress",
            label: mode === "admin" ? "Updated Progress" : "Update Progress",
            content: (
              <div className="space-y-3">
                {mode === "user" ? (
                  <div className="flex justify-end">
                    <SectionAction
                      label="Add Progress"
                      onClick={() => setActiveModal("progress")}
                    />
                  </div>
                ) : null}
                {data.progressItems.length ? (
                  <div className="space-y-4">
                    {data.progressItems.map((item) => (
                      <ProgressItem key={item.id} item={item} />
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    title="No progress yet"
                    description="Progress updates will appear here once they are submitted."
                  />
                )}
              </div>
            ),
          },
          {
            id: "questions",
            label: mode === "admin" ? "Asked Questions" : "Ask Question",
            content: (
              <div className="space-y-3">
                {mode === "user" ? (
                  <div className="flex justify-end">
                    <SectionAction
                      label="Add Question"
                      onClick={() => setActiveModal("question")}
                    />
                  </div>
                ) : null}
                {data.questions.length ? (
                  <div className="space-y-4">
                    {data.questions.map((item) => (
                      <QuestionItem
                        key={item.id}
                        item={item}
                        questionAction={
                          mode === "user" && item.askedBy.id === data.currentUser.id ? (
                            <div className="flex items-center gap-2">
                              <IconButton
                                label="Edit question"
                                onClick={() => openQuestionModal("editQuestion", item)}
                              >
                                <EditIcon className="h-4 w-4" />
                              </IconButton>
                              <IconButton
                                label="Delete question"
                                variant="danger"
                              onClick={() =>
                                handleAction(
                                  async () => {
                                    await submitJson(`/api/questions/${item.id}`, "DELETE");
                                  },
                                  undefined,
                                  "Question deleted successfully.",
                                )
                              }
                              disabled={pending}
                            >
                              <TrashIcon className="h-4 w-4" />
                              </IconButton>
                            </div>
                          ) : null
                        }
                        answerAction={
                          mode === "admin" ? (
                            <div className="flex items-center gap-2">
                              <IconButton
                                label={item.answer ? "Edit answer" : "Answer question"}
                                onClick={() => openQuestionModal("answer", item)}
                              >
                                {item.answer ? (
                                  <EditIcon className="h-4 w-4" />
                                ) : (
                                  <MessageIcon className="h-4 w-4" />
                                )}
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
                          ) : null
                        }
                      />
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    title="No questions yet"
                    description="Questions and answers for this task will appear here."
                  />
                )}
              </div>
            ),
          },
          {
            id: "info",
            label: "Info",
            content: (
              <div className="space-y-3">
                <div className="flex justify-end">
                  <SectionAction
                    label="Add Info"
                    onClick={() => setActiveModal("info")}
                  />
                </div>
                {data.infoItems.length ? (
                  <div className="space-y-4">
                    {data.infoItems.map((item) => (
                      <InfoItem key={item.id} item={item} />
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    title="No info yet"
                    description="Add supporting notes or extra context for this task."
                  />
                )}
              </div>
            ),
          },
        ]}
      />

      <Modal
        open={activeModal === "progress"}
        title="Add Progress"
        onClose={() => setActiveModal(null)}
      >
        <form
          className="space-y-4"
          action={(formData) =>
            handleAction(
              async () => {
                formData.set("taskId", data.task.id);
                await submitProgress(formData);
              },
              () => setActiveModal(null),
              "Progress added successfully.",
            )
          }
        >
          <div>
            <FieldLabel>Message</FieldLabel>
            <textarea
              id="message"
              name="message"
              required
              rows={5}
              className="w-full rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900"
              placeholder="Share what you worked on today..."
            />
          </div>
          <div>
            <FieldLabel>Attachment</FieldLabel>
            <input
              id="file"
              name="file"
              type="file"
              className="block w-full rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600"
            />
          </div>
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={() => setActiveModal(null)} fullWidth>
              Cancel
            </Button>
            <Button type="submit" disabled={pending} fullWidth>
              {pending ? "Saving..." : "Save Progress"}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={activeModal === "question"}
        title="Add Question"
        onClose={() => setActiveModal(null)}
      >
        <form
          className="space-y-4"
          action={(formData) =>
            handleAction(
              async () => {
                await submitJson("/api/questions", "POST", {
                  taskId: data.task.id,
                  question: String(formData.get("question") ?? ""),
                });
              },
              () => setActiveModal(null),
              "Question added successfully.",
            )
          }
        >
          <div>
            <FieldLabel>Question</FieldLabel>
            <textarea
              id="question"
              name="question"
              required
              rows={5}
              defaultValue=""
              className="w-full rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900"
              placeholder="Describe what you need help with..."
            />
          </div>
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={() => setActiveModal(null)} fullWidth>
              Cancel
            </Button>
            <Button type="submit" disabled={pending} fullWidth>
              {pending ? "Sending..." : "Submit Question"}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={activeModal === "editQuestion"}
        title="Edit Question"
        onClose={() => setActiveModal(null)}
      >
        <form
          className="space-y-4"
          action={(formData) =>
            handleAction(
              async () => {
                await submitJson(`/api/questions/${activeQuestion?.id}`, "PATCH", {
                  question: String(formData.get("question") ?? ""),
                });
              },
              () => {
                setActiveModal(null);
                setActiveQuestion(null);
              },
              "Question updated successfully.",
            )
          }
        >
          <div>
            <FieldLabel>Question</FieldLabel>
            <textarea
              name="question"
              required
              rows={5}
              defaultValue={activeQuestion?.question ?? ""}
              className="w-full rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900"
            />
          </div>
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={() => setActiveModal(null)} fullWidth>
              Cancel
            </Button>
            <Button type="submit" disabled={pending} fullWidth>
              {pending ? "Saving..." : "Save Question"}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={activeModal === "info"}
        title="Add Info"
        onClose={() => setActiveModal(null)}
      >
        <form
          className="space-y-4"
          action={(formData) =>
            handleAction(
              async () => {
                await submitInfoForm(formData);
              },
              () => setActiveModal(null),
              "Info added successfully.",
            )
          }
        >
          <div>
            <FieldLabel>Info</FieldLabel>
            <textarea
              id="content"
              name="content"
              required
              rows={5}
              className="w-full rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900"
              placeholder="Add extra context or notes..."
            />
          </div>
          {mode === "user" ? (
            <div>
              <FieldLabel>Attachment</FieldLabel>
              <input
                id="info-file"
                name="file"
                type="file"
                className="block w-full rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600"
              />
            </div>
          ) : null}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={() => setActiveModal(null)} fullWidth>
              Cancel
            </Button>
            <Button type="submit" disabled={pending} fullWidth>
              {pending ? "Saving..." : "Save Info"}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={activeModal === "answer"}
        title={activeQuestion?.answer ? "Edit Answer" : "Answer Question"}
        onClose={() => setActiveModal(null)}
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
              () => {
                setActiveModal(null);
                setActiveQuestion(null);
              },
              activeQuestion?.answer
                ? "Answer updated successfully."
                : "Answer saved successfully.",
            )
          }
        >
          <div>
            <FieldLabel>Answer</FieldLabel>
            <textarea
              id="answer"
              name="answer"
              required
              rows={5}
              defaultValue={activeQuestion?.answer ?? ""}
              className="w-full rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900"
              placeholder="Write the answer here..."
            />
          </div>
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={() => setActiveModal(null)} fullWidth>
              Cancel
            </Button>
            <Button type="submit" disabled={pending} fullWidth>
              {pending ? "Saving..." : "Save Answer"}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={activeModal === "editTask"}
        title="Edit Task"
        onClose={() => setActiveModal(null)}
      >
        <form
          className="space-y-4"
          action={(formData) =>
            handleAction(
              async () => {
                formData.set(
                  "removeFile",
                  String(formData.get("removeFile") === "on"),
                );
                await submitTaskForm(formData);
              },
              () => setActiveModal(null),
              "Task updated successfully.",
            )
          }
        >
          <div>
            <FieldLabel>Assign To</FieldLabel>
            <select
              name="assignedTo"
              required
              defaultValue={data.task.assignedTo.id}
              className="w-full rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900"
            >
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name} ({user.email})
                </option>
              ))}
            </select>
          </div>
          <div>
            <FieldLabel>Title</FieldLabel>
            <input
              name="title"
              required
              defaultValue={data.task.title}
              className="w-full rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900"
            />
          </div>
          <div>
            <FieldLabel>Description</FieldLabel>
            <textarea
              name="description"
              required
              rows={5}
              defaultValue={data.task.description}
              className="w-full rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900"
            />
          </div>
          <div>
            <FieldLabel>Replace Attachment</FieldLabel>
            <input
              name="file"
              type="file"
              className="block w-full rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600"
            />
          </div>
          {data.task.fileUrl ? (
            <label className="flex items-center gap-3 rounded-[24px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
              <input type="checkbox" name="removeFile" className="h-4 w-4" />
              Remove existing attached file
            </label>
          ) : null}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={() => setActiveModal(null)} fullWidth>
              Cancel
            </Button>
            <Button type="submit" disabled={pending} fullWidth>
              {pending ? "Saving..." : "Save Task"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
