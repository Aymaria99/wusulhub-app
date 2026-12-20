import { NextResponse, type NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

// Keep this list in sync with the directories under app/(dashboard). Routes
// not listed here are not gated at the edge and must do their own auth.
const PROTECTED_PREFIXES = [
  "/dashboard",
  "/automations",
  "/campaigns",
  "/diagnostics",
  "/inbox",
  "/logs",
  "/overview",
  "/settings",
];

// Pages opened on the default Render host move to the custom domain, so people
// and Meta reviewers only ever see one address. API routes are left alone on
// purpose (the matcher below never includes them), so webhooks and tracked
// links already sent keep working on the old host.
function canonicalRedirect(request: NextRequest): NextResponse | null {
  const base = process.env.NEXTAUTH_URL;
  if (!base) return null;
  let canonical: URL;
  try {
    canonical = new URL(base);
  } catch {
    return null;
  }
  const host = (request.headers.get("host") ?? request.nextUrl.host).toLowerCase();
  if (!host.endsWith(".onrender.com") || host === canonical.host.toLowerCase()) {
    return null;
  }
  const target = new URL(
    `${request.nextUrl.pathname}${request.nextUrl.search}`,
    canonical.origin
  );
  return NextResponse.redirect(target, 308);
}

export async function proxy(request: NextRequest) {
  const moved = canonicalRedirect(request);
  if (moved) return moved;

  const pathname = request.nextUrl.pathname;
  if (pathname === "/") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }
  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
  const isLogin = pathname === "/login";

  // With the JWT session strategy the session cookie carries the token, so we
  // can verify it cryptographically at the edge (HMAC signature check) instead
  // of just checking for cookie presence — expired or tampered tokens redirect
  // here rather than rendering the shell and bouncing in the layout.
  //
  // getToken() defaults to `secureCookie: false`, i.e. it only looks for the
  // unprefixed `authjs.session-token`. But on HTTPS the Auth.js server sets
  // `__Secure-authjs.session-token` (the salt is the cookie name itself), so
  // without this flag the edge check sees no cookie and bounces every signed-in
  // user back to /login. Mirror the server's own rule exactly — it derives
  // useSecureCookies from the incoming request URL's protocol (init.ts:
  // useSecureCookies ?? url.protocol === "https:", url built from req.url in
  // toInternalRequest). request.nextUrl sees the same normalized URL, so this
  // stays in sync in both directions: https (tunnel/deployed) and local http
  // dev. A NEXTAUTH_URL-based override would desync localhost dev, where the
  // server sets the unprefixed cookie.
  const secureCookie = request.nextUrl.protocol === "https:";
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
    secureCookie,
  });
  const isAuthenticated = Boolean(token);

  if (isProtected && !isAuthenticated) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isLogin && isAuthenticated) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/dashboard/:path*",
    "/automations/:path*",
    "/campaigns/:path*",
    "/diagnostics/:path*",
    "/inbox/:path*",
    "/logs/:path*",
    "/overview/:path*",
    "/settings/:path*",
    "/login",
  ],
};
