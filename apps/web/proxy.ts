import { NextResponse, type NextRequest } from "next/server";

// Trader app requires a signed-in user; marketing pages and /transparency stay public.
// This is only the fast redirect for visitors with no session cookie, so it needs no secrets and runs the same on
// Vercel and Cloudflare. app/(app)/layout.tsx verifies the session; API routes do their own auth check (lib/server/http.ts).
const SESSION_COOKIES = ["authjs.session-token", "__Secure-authjs.session-token"];

export default function proxy(req: NextRequest) {
  // Large sessions are split into numbered chunks (authjs.session-token.0, .1, …).
  if (req.cookies.getAll().some(({ name }) => SESSION_COOKIES.some((s) => name === s || name.startsWith(`${s}.`)))) return;
  const url = new URL("/login", req.nextUrl.origin);
  url.searchParams.set("callbackUrl", req.nextUrl.pathname + req.nextUrl.search);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/dashboard/:path*", "/challenges/:path*", "/trade/:path*", "/checkout/:path*", "/payouts/:path*", "/profile/:path*", "/admin/:path*"],
};
