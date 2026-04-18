import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";

export default auth((req) => {
  const pathname = req.nextUrl.pathname;
  const sessionUser = req.auth?.user;
  const isLoggedIn = Boolean(sessionUser);

  if (pathname.startsWith("/api/auth")) {
    return NextResponse.next();
  }

  if (pathname === "/login") {
    if (!isLoggedIn) {
      return NextResponse.next();
    }

    const target =
      sessionUser?.role === "admin" ? "/admin/tasks" : "/user/tasks";

    return NextResponse.redirect(new URL(target, req.url));
  }

  if (pathname.startsWith("/admin")) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    if (sessionUser?.role !== "admin") {
      return NextResponse.redirect(new URL("/user/tasks", req.url));
    }
  }

  if (pathname.startsWith("/user")) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    if (sessionUser?.role !== "user") {
      return NextResponse.redirect(new URL("/admin/tasks", req.url));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
