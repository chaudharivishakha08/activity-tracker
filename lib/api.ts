import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { HttpError } from "@/lib/utils";
import type { SessionUserShape } from "@/types";

export async function getApiViewer() {
  const session = await auth();

  if (!session?.user?.id || !session.user.email) {
    throw new HttpError(401, "Unauthorized");
  }

  return {
    id: session.user.id,
    name: session.user.name ?? "",
    email: session.user.email,
    image: session.user.image ?? null,
    role: session.user.role,
  } satisfies SessionUserShape;
}

export function handleApiError(error: unknown) {
  if (error instanceof HttpError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }

  console.error(error);

  return NextResponse.json(
    { error: "Something went wrong. Please try again." },
    { status: 500 },
  );
}
