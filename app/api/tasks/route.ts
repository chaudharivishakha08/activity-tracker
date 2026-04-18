import { NextResponse } from "next/server";

import { getApiViewer, handleApiError } from "@/lib/api";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { createTaskForAdmin, getTasksForViewer } from "@/lib/data";
import { HttpError } from "@/lib/utils";

export async function GET() {
  try {
    const viewer = await getApiViewer();
    const tasks = await getTasksForViewer(viewer);

    return NextResponse.json({ tasks });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const viewer = await getApiViewer();

    if (viewer.role !== "admin") {
      throw new HttpError(403, "Only admins can assign tasks.");
    }

    const formData = await request.formData();
    const assignedToId = String(formData.get("assignedTo") ?? "");
    const title = String(formData.get("title") ?? "").trim();
    const description = String(formData.get("description") ?? "").trim();
    const file = formData.get("file");

    if (!assignedToId || !title || !description) {
      throw new HttpError(400, "Assigned user, title, and description are required.");
    }

    let upload;

    if (file instanceof File && file.size > 0) {
      const buffer = Buffer.from(await file.arrayBuffer());
      upload = await uploadToCloudinary(buffer, file.name, "task-files");
    }

    const taskId = await createTaskForAdmin({
      assignedToId,
      title,
      description,
      createdById: viewer.id,
      fileUrl: upload?.url,
      fileName: upload?.fileName,
    });

    return NextResponse.json({ taskId }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
