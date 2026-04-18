import { Navbar } from "@/components/Navbar";
import { requireRole } from "@/lib/session";

export default async function UserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireRole("user");

  return (
    <div className="min-h-screen">
      <Navbar user={user} role="user" />
      <main className="mx-auto w-full max-w-7xl px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
