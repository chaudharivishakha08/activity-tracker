import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import type { SessionUserShape } from "@/types";

export async function getCurrentUser() {
  const session = await auth();

  if (!session?.user) {
    return null;
  }

  return {
    id: session.user.id,
    name: session.user.name ?? "",
    email: session.user.email ?? "",
    image: session.user.image ?? null,
    role: session.user.role,
  } satisfies SessionUserShape;
}

export async function requireUser() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}

export async function requireRole(role: "user" | "admin") {
  const user = await requireUser();

  if (role === "admin" && user.role !== "admin") {
    redirect("/user/tasks");
  }

  if (role === "user" && user.role !== "user") {
    redirect("/admin/tasks");
  }

  return user;
}
