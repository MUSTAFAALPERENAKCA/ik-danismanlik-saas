import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isPublicRoute = createRouteMatcher([
  "/",
  "/pricing",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/basvur(.*)", // iş arayan CV upload sayfası — auth gerekmez
  "/api/cv/parse",
  "/api/webhook(.*)",
]);

export default clerkMiddleware(async (auth, req) => {
  if (!isPublicRoute(req)) {
    await auth.protect();
  }

  // Subdomain'i request header'ına ekle — sayfalar ve route handler'lar
  // bunu okuyup hangi organization'a ait olduklarını bilir.
  const host = req.headers.get("host") ?? "";
  const subdomain = host.split(".")[0];
  const res = NextResponse.next();
  res.headers.set("x-tenant-subdomain", subdomain);
  return res;
});

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
