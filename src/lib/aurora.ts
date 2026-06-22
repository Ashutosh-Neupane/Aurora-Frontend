/**
 * Aurora API client
 *
 * All calls go through the Next.js proxy (/api/aurora/:method) in the browser
 * to avoid CORS issues and to keep the Frappe URL out of client bundles.
 * Server-side (RSC / API routes) calls Frappe directly.
 *
 * Response envelope: { ok: true, data: T } | { ok: false, error: string, code: number }
 * Wrapped by the @aurora_api_response decorator on the backend.
 */

const BASE = (process.env.NEXT_PUBLIC_FRAPPE_URL ?? "http://localhost:8080").replace(/\/$/, "");

// ---------------------------------------------------------------------------
// Methods that must be GET — everything else is POST
// ---------------------------------------------------------------------------
const GET_METHODS = new Set([
  "get_services",
  "get_service",
  "get_products",
  "get_cart",
]);

// ---------------------------------------------------------------------------
// Cookie helpers (browser only)
// ---------------------------------------------------------------------------
function getBrowserCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : null;
}

// ---------------------------------------------------------------------------
// Core fetch wrapper
// ---------------------------------------------------------------------------
export async function auroraCall<T = unknown>(
  method: string,
  params: Record<string, unknown> = {}
): Promise<T> {
  const isServer = typeof window === "undefined";
  const isGet = GET_METHODS.has(method);

  // Route: proxy in browser, direct in server
  let url = isServer
    ? `${BASE}/api/method/aurora.methods.${method}`
    : `/api/aurora/${method}`;

  // GET: append params as query string
  if (isGet && Object.keys(params).length > 0) {
    const qs = new URLSearchParams(
      Object.entries(params).reduce<Record<string, string>>((acc, [k, v]) => {
        acc[k] = typeof v === "object" ? JSON.stringify(v) : String(v);
        return acc;
      }, {})
    ).toString();
    url += `?${qs}`;
  }

  // Build headers
  const headers: Record<string, string> = isGet
    ? { Accept: "application/json" }
    : { "Content-Type": "application/json" };

  // POST in browser: attach CSRF token from Frappe cookie
  if (!isGet && !isServer) {
    const csrf = getBrowserCookie("frappe_csrf_token");
    if (csrf) headers["X-Frappe-CSRF-Token"] = csrf;
  }

  const res = await fetch(url, {
    method: isGet ? "GET" : "POST",
    headers,
    credentials: "include", // sends aurora_session_id + frappe_csrf_token cookies
    body: isGet ? undefined : JSON.stringify(params),
  });

  if (!res.ok) {
    // Try to extract a meaningful error from the response body
    let errMsg = `HTTP ${res.status}`;
    try {
      const errBody = await res.json();
      const envelope = errBody.message ?? errBody;
      if (envelope?.error) errMsg = envelope.error;
      else if (errBody?.exc_type) errMsg = `${errBody.exc_type}: ${errBody.exception ?? errMsg}`;
    } catch {
      // ignore parse failure — use the status code message
    }
    throw new Error(errMsg);
  }

  const raw = await res.json();

  // Frappe wraps API responses in a `message` key; unwrap if present
  const envelope = raw.message ?? raw;

  if (!envelope.ok) {
    const err = new Error(envelope.error ?? "An error occurred");
    (err as any).code = envelope.code ?? 500;
    throw err;
  }

  return envelope.data as T;
}
