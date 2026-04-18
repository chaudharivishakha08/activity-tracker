import { NextResponse } from "next/server";

import { getApiViewer, handleApiError } from "@/lib/api";
import { createQuestionEntry } from "@/lib/data";
import { HttpError } from "@/lib/utils";

export async function POST(request: Request) {
  try {
    const viewer = await getApiViewer();
    const body = (await request.json()) as {
      taskId?: string;
      question?: string;
    };

    if (!body.taskId || !body.question?.trim()) {
      throw new HttpError(400, "Task and question are required.");
    }

    const questionId = await createQuestionEntry({
      taskId: body.taskId,
      viewer,
      question: body.question,
    });

    return NextResponse.json({ questionId }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
