import { NextResponse } from "next/server";

import { getApiViewer, handleApiError } from "@/lib/api";
import {
  deleteQuestionForUser,
  getQuestionsForTask,
  updateQuestionForUser,
} from "@/lib/data";
import { HttpError } from "@/lib/utils";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const viewer = await getApiViewer();
    const { id } = await params;
    const questions = await getQuestionsForTask(id, viewer);

    return NextResponse.json({ questions });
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
    const { question } = (await request.json()) as { question?: string };

    if (!question?.trim()) {
      throw new HttpError(400, "Question is required.");
    }

    const { id } = await params;
    const questionId = await updateQuestionForUser({
      questionId: id,
      viewer,
      question,
    });

    return NextResponse.json({ questionId });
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
    const { id } = await params;
    await deleteQuestionForUser(id, viewer);

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
