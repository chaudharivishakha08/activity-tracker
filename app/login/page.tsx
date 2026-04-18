import { redirect } from "next/navigation";

import { LoginCard } from "@/components/LoginCard";
import { getCurrentUser } from "@/lib/session";

export default async function LoginPage() {
  const user = await getCurrentUser();

  if (user) {
    redirect(user.role === "admin" ? "/admin/tasks" : "/user/tasks");
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[linear-gradient(180deg,#f2f5ff_0%,#eef2fb_100%)] px-4 py-4 sm:py-10">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(92,107,255,0.12),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(79,100,255,0.10),transparent_24%)]" />
      <LoginCard />
    </main>
  );
}
