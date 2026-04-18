import { isValidObjectId, Types } from "mongoose";

import { dbConnect } from "@/lib/dbConnect";
import { InfoModel } from "@/lib/models/Info";
import { ProgressModel } from "@/lib/models/Progress";
import { QuestionModel } from "@/lib/models/Question";
import { TaskModel } from "@/lib/models/Task";
import { UserModel } from "@/lib/models/User";
import { HttpError } from "@/lib/utils";
import type {
  InfoSummary,
  PersonSummary,
  ProgressSummary,
  QuestionSummary,
  SessionUserShape,
  TaskDetailData,
  TaskSummary,
} from "@/types";

type DbPerson = {
  _id: Types.ObjectId;
  name: string;
  email: string;
  image?: string;
  role?: "user" | "admin";
};

type PopulatedTaskDoc = {
  _id: Types.ObjectId;
  title: string;
  description: string;
  assignedTo: DbPerson;
  createdBy: DbPerson;
  fileUrl?: string;
  fileName?: string;
  createdAt: Date;
};

type PopulatedQuestionDoc = {
  _id: Types.ObjectId;
  taskId: Types.ObjectId;
  askedBy: DbPerson;
  question: string;
  answer: string;
  answeredAt?: Date | null;
  createdAt: Date;
};

function assertObjectId(id: string, label: string) {
  if (!isValidObjectId(id)) {
    throw new HttpError(400, `Invalid ${label}.`);
  }
}

function toPersonSummary(person: DbPerson): PersonSummary {
  return {
    id: person._id.toString(),
    name: person.name,
    email: person.email,
    image: person.image || "",
    role: person.role,
  };
}

function toTaskSummary(task: PopulatedTaskDoc): TaskSummary {
  return {
    id: task._id.toString(),
    title: task.title,
    description: task.description,
    assignedTo: toPersonSummary(task.assignedTo),
    createdBy: toPersonSummary(task.createdBy),
    fileUrl: task.fileUrl || "",
    fileName: task.fileName || "",
    createdAt: task.createdAt.toISOString(),
  };
}

async function getTaskForAccess(taskId: string) {
  assertObjectId(taskId, "task id");
  await dbConnect();

  const task = await TaskModel.findById(taskId)
    .populate("assignedTo", "name email image role")
    .populate("createdBy", "name email image role")
    .lean<PopulatedTaskDoc | null>();

  if (!task) {
    throw new HttpError(404, "Task not found.");
  }

  return task;
}

function ensureTaskViewer(task: PopulatedTaskDoc, viewer: SessionUserShape) {
  const assignedId = task.assignedTo._id.toString();

  if (viewer.role !== "admin" && assignedId !== viewer.id) {
    throw new HttpError(403, "You do not have access to this task.");
  }
}

export async function getTasksForViewer(viewer: SessionUserShape) {
  await dbConnect();

  const query =
    viewer.role === "admin" ? {} : { assignedTo: new Types.ObjectId(viewer.id) };

  const tasks = await TaskModel.find(query)
    .sort({ createdAt: -1 })
    .populate("assignedTo", "name email image role")
    .populate("createdBy", "name email image role")
    .lean<PopulatedTaskDoc[]>();

  return tasks.map(toTaskSummary);
}

export async function getTaskDetailForViewer(
  taskId: string,
  viewer: SessionUserShape,
): Promise<TaskDetailData> {
  const task = await getTaskForAccess(taskId);

  ensureTaskViewer(task, viewer);

  const [progressDocs, questionDocs, infoDocs] = await Promise.all([
    ProgressModel.find({ taskId: task._id })
      .sort({ createdAt: -1 })
      .populate("userId", "name email image role")
      .lean<
        Array<{
          _id: Types.ObjectId;
          message: string;
          fileUrl?: string;
          fileName?: string;
          createdAt: Date;
          userId: DbPerson;
        }>
      >(),
    QuestionModel.find({ taskId: task._id })
      .sort({ createdAt: -1 })
      .populate("askedBy", "name email image role")
      .lean<
        Array<{
          _id: Types.ObjectId;
          question: string;
          answer: string;
          answeredAt?: Date | null;
          createdAt: Date;
          askedBy: DbPerson;
        }>
      >(),
    InfoModel.find({ taskId: task._id })
      .sort({ createdAt: -1 })
      .populate("addedBy", "name email image role")
      .lean<
        Array<{
          _id: Types.ObjectId;
          content: string;
          fileUrl?: string;
          fileName?: string;
          createdAt: Date;
          addedBy: DbPerson;
        }>
      >(),
  ]);

  return {
    task: toTaskSummary(task),
    progressItems: progressDocs.map(
      (item): ProgressSummary => ({
        id: item._id.toString(),
        message: item.message,
        user: toPersonSummary(item.userId),
        fileUrl: item.fileUrl || "",
        fileName: item.fileName || "",
        createdAt: item.createdAt.toISOString(),
      }),
    ),
    questions: questionDocs.map(
      (item): QuestionSummary => ({
        id: item._id.toString(),
        question: item.question,
        answer: item.answer,
        answeredAt: item.answeredAt ? item.answeredAt.toISOString() : null,
        createdAt: item.createdAt.toISOString(),
        askedBy: toPersonSummary(item.askedBy),
      }),
    ),
    infoItems: infoDocs.map(
      (item): InfoSummary => ({
        id: item._id.toString(),
        content: item.content,
        fileUrl: item.fileUrl || "",
        fileName: item.fileName || "",
        createdAt: item.createdAt.toISOString(),
        addedBy: toPersonSummary(item.addedBy),
      }),
    ),
    currentUser: viewer,
  };
}

export async function createTaskForAdmin(input: {
  title: string;
  description: string;
  assignedToId: string;
  createdById: string;
  fileUrl?: string;
  fileName?: string;
}) {
  assertObjectId(input.assignedToId, "assigned user id");
  assertObjectId(input.createdById, "creator id");
  await dbConnect();

  const assignedUser = await UserModel.findOne({
    _id: input.assignedToId,
    role: "user",
  }).lean();

  if (!assignedUser) {
    throw new HttpError(404, "Assigned user not found.");
  }

  const task = await TaskModel.create({
    title: input.title.trim(),
    description: input.description.trim(),
    assignedTo: input.assignedToId,
    createdBy: input.createdById,
    fileUrl: input.fileUrl ?? "",
    fileName: input.fileName ?? "",
  });

  return task._id.toString();
}

export async function getTaskByIdForViewer(
  taskId: string,
  viewer: SessionUserShape,
) {
  const detail = await getTaskDetailForViewer(taskId, viewer);
  return detail.task;
}

export async function updateTaskForAdmin(input: {
  taskId: string;
  title: string;
  description: string;
  assignedToId: string;
  fileUrl?: string;
  fileName?: string;
  removeFile?: boolean;
}) {
  assertObjectId(input.taskId, "task id");
  assertObjectId(input.assignedToId, "assigned user id");
  await dbConnect();

  const assignedUser = await UserModel.findOne({
    _id: input.assignedToId,
    role: "user",
  }).lean();

  if (!assignedUser) {
    throw new HttpError(404, "Assigned user not found.");
  }

  const update: Record<string, string | Types.ObjectId> = {
    title: input.title.trim(),
    description: input.description.trim(),
    assignedTo: new Types.ObjectId(input.assignedToId),
  };

  if (input.removeFile) {
    update.fileUrl = "";
    update.fileName = "";
  }

  if (input.fileUrl) {
    update.fileUrl = input.fileUrl;
    update.fileName = input.fileName ?? "";
  }

  const task = await TaskModel.findByIdAndUpdate(input.taskId, update, {
    new: true,
  }).lean();

  if (!task) {
    throw new HttpError(404, "Task not found.");
  }

  return task._id.toString();
}

export async function deleteTaskForAdmin(taskId: string) {
  assertObjectId(taskId, "task id");
  await dbConnect();

  const task = await TaskModel.findByIdAndDelete(taskId).lean();

  if (!task) {
    throw new HttpError(404, "Task not found.");
  }

  await Promise.all([
    ProgressModel.deleteMany({ taskId }),
    QuestionModel.deleteMany({ taskId }),
    InfoModel.deleteMany({ taskId }),
  ]);
}

export async function getProgressForTask(taskId: string, viewer: SessionUserShape) {
  const detail = await getTaskDetailForViewer(taskId, viewer);
  return detail.progressItems;
}

export async function createProgressEntry(input: {
  taskId: string;
  viewer: SessionUserShape;
  message: string;
  fileUrl?: string;
  fileName?: string;
}) {
  if (input.viewer.role !== "user") {
    throw new HttpError(403, "Only users can add progress.");
  }

  const task = await getTaskForAccess(input.taskId);
  ensureTaskViewer(task, input.viewer);

  const progress = await ProgressModel.create({
    taskId: input.taskId,
    userId: input.viewer.id,
    message: input.message.trim(),
    fileUrl: input.fileUrl ?? "",
    fileName: input.fileName ?? "",
  });

  return progress._id.toString();
}

export async function getQuestionsForTask(taskId: string, viewer: SessionUserShape) {
  const detail = await getTaskDetailForViewer(taskId, viewer);
  return detail.questions;
}

export async function createQuestionEntry(input: {
  taskId: string;
  viewer: SessionUserShape;
  question: string;
}) {
  if (input.viewer.role !== "user") {
    throw new HttpError(403, "Only users can ask questions.");
  }

  const task = await getTaskForAccess(input.taskId);
  ensureTaskViewer(task, input.viewer);

  const question = await QuestionModel.create({
    taskId: input.taskId,
    askedBy: input.viewer.id,
    question: input.question.trim(),
  });

  return question._id.toString();
}

async function getQuestionForViewer(questionId: string, viewer: SessionUserShape) {
  assertObjectId(questionId, "question id");
  await dbConnect();

  const question = await QuestionModel.findById(questionId)
    .populate("askedBy", "name email image role")
    .lean<PopulatedQuestionDoc | null>();

  if (!question) {
    throw new HttpError(404, "Question not found.");
  }

  const task = await getTaskForAccess(question.taskId.toString());
  ensureTaskViewer(task, viewer);

  return question;
}

export async function updateQuestionForUser(input: {
  questionId: string;
  viewer: SessionUserShape;
  question: string;
}) {
  const existing = await getQuestionForViewer(input.questionId, input.viewer);

  if (input.viewer.role !== "user" || existing.askedBy._id.toString() !== input.viewer.id) {
    throw new HttpError(403, "You can only edit your own questions.");
  }

  const updated = await QuestionModel.findByIdAndUpdate(
    input.questionId,
    { question: input.question.trim() },
    { new: true },
  ).lean();

  if (!updated) {
    throw new HttpError(404, "Question not found.");
  }

  return updated._id.toString();
}

export async function deleteQuestionForUser(questionId: string, viewer: SessionUserShape) {
  const existing = await getQuestionForViewer(questionId, viewer);

  if (viewer.role !== "user" || existing.askedBy._id.toString() !== viewer.id) {
    throw new HttpError(403, "You can only delete your own questions.");
  }

  await QuestionModel.findByIdAndDelete(questionId);
}

export async function answerQuestion(
  questionId: string,
  answer: string,
  viewer: SessionUserShape,
) {
  await getQuestionForViewer(questionId, viewer);

  const question = await QuestionModel.findByIdAndUpdate(
    questionId,
    {
      answer: answer.trim(),
      answeredAt: new Date(),
    },
    {
      new: true,
    },
  ).lean();

  if (!question) {
    throw new HttpError(404, "Question not found.");
  }

  return question._id.toString();
}

export async function deleteAnswer(questionId: string, viewer: SessionUserShape) {
  await getQuestionForViewer(questionId, viewer);

  const question = await QuestionModel.findByIdAndUpdate(
    questionId,
    {
      answer: "",
      answeredAt: null,
    },
    { new: true },
  ).lean();

  if (!question) {
    throw new HttpError(404, "Question not found.");
  }

  return question._id.toString();
}

export async function getInfoForTask(taskId: string, viewer: SessionUserShape) {
  const detail = await getTaskDetailForViewer(taskId, viewer);
  return detail.infoItems;
}

export async function createInfoEntry(input: {
  taskId: string;
  viewer: SessionUserShape;
  content: string;
  fileUrl?: string;
  fileName?: string;
}) {
  const task = await getTaskForAccess(input.taskId);
  ensureTaskViewer(task, input.viewer);

  const info = await InfoModel.create({
    taskId: input.taskId,
    addedBy: input.viewer.id,
    content: input.content.trim(),
    fileUrl: input.fileUrl ?? "",
    fileName: input.fileName ?? "",
  });

  return info._id.toString();
}

export async function getStudentUsers() {
  await dbConnect();

  const users = await UserModel.find({ role: "user" })
    .sort({ name: 1 })
    .lean<Array<DbPerson>>();

  return users.map(toPersonSummary);
}

export async function getDailyOverview() {
  await dbConnect();

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date(startOfDay);
  endOfDay.setDate(endOfDay.getDate() + 1);

  const [progressDocs, questionDocs] = await Promise.all([
    ProgressModel.find({
      createdAt: {
        $gte: startOfDay,
        $lt: endOfDay,
      },
    })
      .sort({ createdAt: -1 })
      .populate("userId", "name email image role")
      .populate({
        path: "taskId",
        select: "title",
      })
      .lean<
        Array<{
          _id: Types.ObjectId;
          message: string;
          fileUrl?: string;
          fileName?: string;
          createdAt: Date;
          userId: DbPerson;
          taskId: { _id: Types.ObjectId; title: string };
        }>
      >(),
    QuestionModel.find({
      createdAt: {
        $gte: startOfDay,
        $lt: endOfDay,
      },
    })
      .sort({ createdAt: -1 })
      .populate("askedBy", "name email image role")
      .populate({
        path: "taskId",
        select: "title",
      })
      .lean<
        Array<{
          _id: Types.ObjectId;
          question: string;
          answer: string;
          answeredAt?: Date | null;
          createdAt: Date;
          askedBy: DbPerson;
          taskId: { _id: Types.ObjectId; title: string };
        }>
      >(),
  ]);

  return {
    progressItems: progressDocs.map(
      (item): ProgressSummary => ({
        id: item._id.toString(),
        message: item.message,
        fileUrl: item.fileUrl || "",
        fileName: item.fileName || "",
        createdAt: item.createdAt.toISOString(),
        user: toPersonSummary(item.userId),
        task: {
          id: item.taskId._id.toString(),
          title: item.taskId.title,
        },
      }),
    ),
    questions: questionDocs.map(
      (item): QuestionSummary => ({
        id: item._id.toString(),
        question: item.question,
        answer: item.answer,
        answeredAt: item.answeredAt ? item.answeredAt.toISOString() : null,
        createdAt: item.createdAt.toISOString(),
        askedBy: toPersonSummary(item.askedBy),
        task: {
          id: item.taskId._id.toString(),
          title: item.taskId.title,
        },
      }),
    ),
  };
}
