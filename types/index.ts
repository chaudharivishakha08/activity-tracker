import type { Types } from "mongoose";

export type UserRole = "user" | "admin";

export interface SessionUserShape {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
}

export interface IUser {
  _id: Types.ObjectId;
  name: string;
  email: string;
  image?: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export interface ITask {
  _id: Types.ObjectId;
  title: string;
  description: string;
  assignedTo: Types.ObjectId;
  createdBy: Types.ObjectId;
  fileUrl?: string;
  fileName?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IProgress {
  _id: Types.ObjectId;
  taskId: Types.ObjectId;
  userId: Types.ObjectId;
  message: string;
  fileUrl?: string;
  fileName?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IQuestion {
  _id: Types.ObjectId;
  taskId: Types.ObjectId;
  askedBy: Types.ObjectId;
  question: string;
  answer: string;
  answeredAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IInfo {
  _id: Types.ObjectId;
  taskId: Types.ObjectId;
  addedBy: Types.ObjectId;
  content: string;
  fileUrl?: string;
  fileName?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface PersonSummary {
  id: string;
  name: string;
  email: string;
  image?: string;
  role?: UserRole;
}

export interface TaskSummary {
  id: string;
  title: string;
  description: string;
  assignedTo: PersonSummary;
  createdBy: PersonSummary;
  fileUrl?: string;
  fileName?: string;
  createdAt: string;
}

export interface ProgressSummary {
  id: string;
  message: string;
  user: PersonSummary;
  fileUrl?: string;
  fileName?: string;
  createdAt: string;
  task?: Pick<TaskSummary, "id" | "title">;
}

export interface QuestionSummary {
  id: string;
  question: string;
  answer: string;
  answeredAt?: string | null;
  createdAt: string;
  askedBy: PersonSummary;
  task?: Pick<TaskSummary, "id" | "title">;
}

export interface InfoSummary {
  id: string;
  content: string;
  addedBy: PersonSummary;
  fileUrl?: string;
  fileName?: string;
  createdAt: string;
}

export interface TaskDetailData {
  task: TaskSummary;
  progressItems: ProgressSummary[];
  questions: QuestionSummary[];
  infoItems: InfoSummary[];
  currentUser: SessionUserShape;
}
