import { NextResponse, type NextFetchEvent, type NextMiddleware, type NextRequest } from 'next/server';
import { auth } from '@/auth';

/** Pages reachable without a session. */
const PUBLIC_PATHS = ['/login', '/signup', '/forgot-password', '/reset-password', '/offline'];

/**
 * First line of defence only: redirects signed-out visitors to /login and,
 * on page loads, slides the session's idle expiry forward.
 * Every page, server action and route handler still checks the session itself
 * (see src/server/session.ts) — never rely on the proxy alone.
 */
// auth()'s overloads also cover route handlers; as a proxy it is called (request, event).
const withAuth = auth((req) => {
  const { pathname, search } = req.nextUrl;
  const isPublic = PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));
  if (req.auth || isPublic) return;

  const login = new URL('/login', req.nextUrl.origin);
  login.searchParams.set('callbackUrl', pathname + search);
  // A session cookie that no longer yields a session = it expired or was revoked.
  if (req.cookies.getAll().some((c) => c.name.includes('authjs.session-token'))) {
    login.searchParams.set('reason', 'expired');
  }
  return NextResponse.redirect(login);
}) as unknown as NextMiddleware;

/**
 * Only page loads re-issue the session cookie. Requests the page makes with
 * fetch (router prefetches, page data, server actions) never do: one sent
 * before a sign-out or a demo role switch can be answered after it, and its
 * cookie, signed for the old login, would overwrite the new one. Activity
 * still keeps the session alive through SessionTimeout's /api/auth/session
 * keep-alive. Without Sec-Fetch-Mode (old browsers), keep the old behaviour.
 */
export default async function proxy(req: NextRequest, event: NextFetchEvent) {
  const response = await withAuth(req, event);
  const mode = req.headers.get('sec-fetch-mode');
  if (!response || !mode || mode === 'navigate') return response;
  // Rebuilt rather than headers.delete(): Set-Cookie can be a protected header on a Response.
  const headers = new Headers();
  response.headers.forEach((value, name) => {
    if (name !== 'set-cookie') headers.append(name, value);
  });
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

export const config = {
  // Skip auth endpoints, cron (bearer token), M-Pesa callbacks (per-request / per-shop secrets) and static assets.
  // The app manifest, service worker and icons must load signed out, so the login page is installable.
  matcher: [
    '/((?!api/auth|api/cron|api/mpesa|api/payments|_next/static|_next/image|favicon.ico|manifest.webmanifest|sw.js|icons/).*)',
  ],
};
