import { NextResponse } from "next/server";

import { getApiViewer, handleApiError } from "@/lib/api";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { createInfoEntry, getInfoForTask } from "@/lib/data";
import { HttpError } from "@/lib/utils";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ taskId: string }> },
) {
  try {
    const viewer = await getApiViewer();
    const { taskId } = await params;
    const infoItems = await getInfoForTask(taskId, viewer);

    return NextResponse.json({ infoItems });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ taskId: string }> },
) {
  try {
    const viewer = await getApiViewer();
    const formData = await request.formData();
    const content = String(formData.get("content") ?? "").trim();
    const file = formData.get("file");

    if (!content) {
      throw new HttpError(400, "Content is required.");
    }

    let upload;

    if (file instanceof File && file.size > 0) {
      const buffer = Buffer.from(await file.arrayBuffer());
      upload = await uploadToCloudinary(buffer, file.name, "info-files");
    }

    const { taskId } = await params;
    const infoId = await createInfoEntry({
      taskId,
      viewer,
      content,
      fileUrl: upload?.url,
      fileName: upload?.fileName,
    });

    return NextResponse.json({ infoId }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
