import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";

const isPublicRoute = createRouteMatcher([
  "/",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/basvur(.*)", // iş arayan CV upload sayfası — auth gerekmez
  "/api/cv/parse",
  "/api/webhook(.*)",
]);

const demoMiddleware: (req: NextRequest) => NextResponse = () => NextResponse.next();

const clerkBasedMiddleware = clerkMiddleware(async (auth, req) => {
  if (!isPublicRoute(req)) {
    await auth.protect();
  }
  return NextResponse.next();
});

/**
 * DEMO_MODE=true iken Clerk tamamen devre dışı — sahte veriyle ekran görüntüsü
 * almak için kullanılır, gerçek Clerk anahtarı gerektirmez. Production'da
 * bu flag asla açılmamalı (lib/auth.ts:requireAuth de aynı flag'i kontrol eder).
 */
export default process.env.DEMO_MODE === "true"
  ? demoMiddleware
  : clerkBasedMiddleware;

export const config = {
  matcher: [
    "/((?!_next|[^?]*\\.(?:html?|css|js|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
