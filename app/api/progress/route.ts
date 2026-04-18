import { NextResponse } from "next/server";

import { getApiViewer, handleApiError } from "@/lib/api";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { createProgressEntry } from "@/lib/data";
import { HttpError } from "@/lib/utils";

export async function POST(request: Request) {
  try {
    const viewer = await getApiViewer();
    const formData = await request.formData();
    const taskId = String(formData.get("taskId") ?? "");
    const message = String(formData.get("message") ?? "").trim();
    const file = formData.get("file");

    if (!taskId || !message) {
      throw new HttpError(400, "Task and message are required.");
    }

    let upload;

    if (file instanceof File && file.size > 0) {
      const buffer = Buffer.from(await file.arrayBuffer());
      upload = await uploadToCloudinary(buffer, file.name, "progress-files");
    }

    const progressId = await createProgressEntry({
      taskId,
      viewer,
      message,
      fileUrl: upload?.url,
      fileName: upload?.fileName,
    });

    return NextResponse.json({ progressId }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
