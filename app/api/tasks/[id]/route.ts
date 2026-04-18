import { NextResponse } from "next/server";

import { getApiViewer, handleApiError } from "@/lib/api";
import { uploadToCloudinary } from "@/lib/cloudinary";
import {
  deleteTaskForAdmin,
  getTaskByIdForViewer,
  updateTaskForAdmin,
} from "@/lib/data";
import { HttpError } from "@/lib/utils";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const viewer = await getApiViewer();
    const { id } = await params;
    const task = await getTaskByIdForViewer(id, viewer);

    return NextResponse.json({ task });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const viewer = await getApiViewer();

    if (viewer.role !== "admin") {
      throw new HttpError(403, "Only admins can edit tasks.");
    }

    const { id } = await params;
    const formData = await request.formData();
    const assignedToId = String(formData.get("assignedTo") ?? "");
    const title = String(formData.get("title") ?? "").trim();
    const description = String(formData.get("description") ?? "").trim();
    const removeFile = String(formData.get("removeFile") ?? "") === "true";
    const file = formData.get("file");

    if (!assignedToId || !title || !description) {
      throw new HttpError(400, "Assigned user, title, and description are required.");
    }

    let upload;

    if (file instanceof File && file.size > 0) {
      const buffer = Buffer.from(await file.arrayBuffer());
      upload = await uploadToCloudinary(buffer, file.name, "task-files");
    }

    const taskId = await updateTaskForAdmin({
      taskId: id,
      assignedToId,
      title,
      description,
      removeFile,
      fileUrl: upload?.url,
      fileName: upload?.fileName,
    });

    return NextResponse.json({ taskId });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const viewer = await getApiViewer();

    if (viewer.role !== "admin") {
      throw new HttpError(403, "Only admins can delete tasks.");
    }

    const { id } = await params;
    await deleteTaskForAdmin(id);

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
