import { model, models, Schema, type Model } from "mongoose";

import type { IProgress } from "@/types";

const progressSchema = new Schema<IProgress>(
  {
    taskId: {
      type: Schema.Types.ObjectId,
      ref: "Task",
      required: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    fileUrl: {
      type: String,
      default: "",
    },
    fileName: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  },
);

export const ProgressModel =
  (models.Progress as Model<IProgress>) ||
  model<IProgress>("Progress", progressSchema);
