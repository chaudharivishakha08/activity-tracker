import { NextResponse } from "next/server";

import { getApiViewer, handleApiError } from "@/lib/api";
import { getProgressForTask } from "@/lib/data";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ taskId: string }> },
) {
  try {
    const viewer = await getApiViewer();
    const { taskId } = await params;
    const progressItems = await getProgressForTask(taskId, viewer);

    return NextResponse.json({ progressItems });
  } catch (error) {
    return handleApiError(error);
  }
}
