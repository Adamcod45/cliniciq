// Next.js 16 calls this file "proxy" (it used to be "middleware").
// Decides who may see what, before any page renders.

import { NextResponse } from "next/server";
import { auth } from "./auth";

const DOCTORS = "/dashboard/doctors";

export default auth((req) => {
  const { pathname, search } = req.nextUrl;
  const user = req.auth?.user;
  const signedIn = Boolean(user);
  const verified = Boolean(user?.verified);
  const go = (path: string) => NextResponse.redirect(new URL(path, req.url));

  if (pathname.startsWith("/dashboard")) {
    // Every dashboard page needs a signed-in user.
    if (!signedIn) return go(`/login?next=${encodeURIComponent(pathname + search)}`);
    // The doctor area also needs a doctor whose licence has been checked.
    if (pathname.startsWith(DOCTORS) && !verified) return go("/onboarding");
  }

  if (pathname === "/onboarding") {
    if (!signedIn) return go("/login");
    if (verified) return go(DOCTORS);
  }

  // Already in: no need to see the login or register pages.
  if ((pathname === "/login" || pathname === "/register") && verified) return go(DOCTORS);

  return NextResponse.next();
});

export const config = { matcher: ["/dashboard/:path*", "/onboarding", "/login", "/register"] };
