import { model, models, Schema, type Model } from "mongoose";

import type { IInfo } from "@/types";

const infoSchema = new Schema<IInfo>(
  {
    taskId: {
      type: Schema.Types.ObjectId,
      ref: "Task",
      required: true,
    },
    addedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    content: {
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

export const InfoModel =
  (models.Info as Model<IInfo>) || model<IInfo>("Info", infoSchema);
