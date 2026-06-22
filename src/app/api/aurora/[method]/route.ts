/**
 * Next.js API proxy: /api/aurora/:method
 *
 * Sits between the browser and the Frappe backend to:
 *  1. Avoid CORS preflight issues (browser talks same-origin to Next.js)
 *  2. Forward session cookies (aurora_session_id, frappe_csrf_token) intact
 *  3. Inject X-Frappe-CSRF-Token header on POST requests (Frappe requires it)
 *  4. Relay set-cookie headers back so the browser stays in sync
 */

import { NextRequest, NextResponse } from "next/server";

const BASE = (process.env.NEXT_PUBLIC_FRAPPE_URL ?? "http://localhost:8080").replace(/\/$/, "");

/** Extract a single named cookie value from a raw Cookie header string. */
function parseCookie(cookieHeader: string, name: string): string | null {
  if (!cookieHeader) return null;
  const entry = cookieHeader
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${name}=`));
  return entry ? decodeURIComponent(entry.slice(name.length + 1)) : null;
}

/** Forward all set-cookie values from a Frappe response back to the browser. */
function forwardSetCookieHeaders(frappRes: Response, out: Headers): void {
  // fetch() collapses multiple set-cookie into one comma-joined string in some
  // runtimes; use getSetCookie() when available (Node 18+), else fall back.
  if (typeof (frappRes.headers as any).getSetCookie === "function") {
    const cookies: string[] = (frappRes.headers as any).getSetCookie();
    cookies.forEach((c: string) => out.append("set-cookie", c));
  } else {
    const raw = frappRes.headers.get("set-cookie");
    if (raw) out.set("set-cookie", raw);
  }
}

// ---------------------------------------------------------------------------
// GET — catalogue & cart reads
// ---------------------------------------------------------------------------
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ method: string }> }
) {
  const { method } = await params;
  const { searchParams } = new URL(request.url);

  const url = `${BASE}/api/method/aurora.methods.${method}${
    searchParams.toString() ? `?${searchParams.toString()}` : ""
  }`;

  const cookieHeader = request.headers.get("cookie") ?? "";

  try {
    const upstream = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Cookie: cookieHeader, // forward all cookies including aurora_session_id
      },
    });

    const data = await upstream.json();
    const out = new Headers({ "Content-Type": "application/json" });
    forwardSetCookieHeaders(upstream, out);

    return new NextResponse(JSON.stringify(data), {
      status: upstream.status,
      headers: out,
    });
  } catch (err: any) {
    console.error(`[aurora proxy GET] ${method}:`, err);
    return NextResponse.json(
      { ok: false, error: err.message ?? "Proxy error" },
      { status: 502 }
    );
  }
}

// ---------------------------------------------------------------------------
// POST — cart mutations, checkout
// ---------------------------------------------------------------------------
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ method: string }> }
) {
  const { method } = await params;
  const url = `${BASE}/api/method/aurora.methods.${method}`;

  let body: unknown = null;
  try {
    body = await request.json();
  } catch {
    // empty or non-JSON body is fine for e.g. clear_cart
  }

  const cookieHeader = request.headers.get("cookie") ?? "";

  // Frappe requires X-Frappe-CSRF-Token on every POST.
  // It stores the token in the frappe_csrf_token cookie.
  // Fall back to "fetch" which tells Frappe to issue a new token (guest-safe).
  const csrfToken = parseCookie(cookieHeader, "frappe_csrf_token") ?? "fetch";

  try {
    const upstream = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Cookie: cookieHeader, // forward aurora_session_id + frappe_csrf_token
        "X-Frappe-CSRF-Token": csrfToken,
      },
      body: body !== null ? JSON.stringify(body) : undefined,
    });

    const data = await upstream.json();
    const out = new Headers({ "Content-Type": "application/json" });
    forwardSetCookieHeaders(upstream, out);

    // Log non-2xx upstream responses to the server console for easier debugging
    if (!upstream.ok) {
      console.error(
        `[aurora proxy POST] upstream ${upstream.status} for ${method}:`,
        JSON.stringify(data).slice(0, 500)
      );
    }

    return new NextResponse(JSON.stringify(data), {
      status: upstream.status,
      headers: out,
    });
  } catch (err: any) {
    console.error(`[aurora proxy POST] ${method}:`, err);
    return NextResponse.json(
      { ok: false, error: err.message ?? "Proxy error" },
      { status: 502 }
    );
  }
}
