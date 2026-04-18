import { NextResponse } from "next/server";

import { getApiViewer, handleApiError } from "@/lib/api";
import { answerQuestion, deleteAnswer } from "@/lib/data";
import { HttpError } from "@/lib/utils";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const viewer = await getApiViewer();

    if (viewer.role !== "admin") {
      throw new HttpError(403, "Only admins can answer questions.");
    }

    const { answer } = (await request.json()) as { answer?: string };

    if (!answer?.trim()) {
      throw new HttpError(400, "Answer is required.");
    }

    const { id } = await params;
    const questionId = await answerQuestion(id, answer, viewer);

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

    if (viewer.role !== "admin") {
      throw new HttpError(403, "Only admins can delete answers.");
    }

    const { id } = await params;
    const questionId = await deleteAnswer(id, viewer);

    return NextResponse.json({ questionId });
  } catch (error) {
    return handleApiError(error);
  }
}
