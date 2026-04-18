import { NextResponse } from "next/server";

import { getApiViewer, handleApiError } from "@/lib/api";
import { getStudentUsers } from "@/lib/data";
import { HttpError } from "@/lib/utils";

export async function GET() {
  try {
    const viewer = await getApiViewer();

    if (viewer.role !== "admin") {
      throw new HttpError(403, "Only admins can view users.");
    }

    const users = await getStudentUsers();

    return NextResponse.json({ users });
  } catch (error) {
    return handleApiError(error);
  }
}
