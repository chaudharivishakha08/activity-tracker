import { model, models, Schema, type Model } from "mongoose";

import type { IQuestion } from "@/types";

const questionSchema = new Schema<IQuestion>(
  {
    taskId: {
      type: Schema.Types.ObjectId,
      ref: "Task",
      required: true,
    },
    askedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    question: {
      type: String,
      required: true,
      trim: true,
    },
    answer: {
      type: String,
      default: "",
      trim: true,
    },
    answeredAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

export const QuestionModel =
  (models.Question as Model<IQuestion>) ||
  model<IQuestion>("Question", questionSchema);
