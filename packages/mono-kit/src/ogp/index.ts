// mono-kit/ogp: the OGP API that mk-link-card reads with ogp-origin (GET <origin>/api/ogp?url=...),
// as a function from a Request to a Response (the Fetch API), so any server can answer it: a
// Worker's fetch handler, or a route of Hono or another framework (app.get("/api/ogp", (c) =>
// ogp(c.req.raw))). The fetch and its checks are in ogp.ts; this file adds the query, the JSON
// answers, their cache headers and CORS (the same headers as hono/cors with allowMethods GET and
// OPTIONS and the origin chosen by allowedOrigin).
import {
  allowedOrigin,
  checkTarget,
  fetchPage,
  isBlockedTarget,
  ownPage,
  parseOgp,
  readOwnPage,
} from "./ogp";
import type { Ogp } from "./ogp";

export type { Ogp } from "./ogp";

/** Static assets to read this server's own pages from (such as the ASSETS binding of Workers Assets). */
export type OgpAssets = {
  fetch(request: Request): Promise<Response>;
};

export type OgpHandlerOptions = {
  /**
   * Origins whose browser pages may read the answers, comma-separated: exact origins
   * ("https://example.com"), a wildcard for subdomains ("https://*.example.com", which does not
   * match example.com itself) or "*". Unset or empty: no Access-Control-Allow-Origin (same-origin
   * pages still work).
   */
  allowedOrigins?: string;
  /**
   * Where pages on the request's own host are read from. Unset: a URL on the own host is refused
   * like any other URL that is not allowed.
   */
  assets?: OgpAssets;
};

export type OgpHandler = (request: Request) => Promise<Response>;

// Failures are never cached, so a page that works later is not stuck on an error.
const NO_STORE = { "Cache-Control": "no-store" };
const CACHED = {
  "Cache-Control": "public, max-age=3600, s-maxage=3600, stale-if-error=86400",
  "Cache-Tag": "ogp-data",
};
const ALLOW_METHODS = "GET,OPTIONS";

const json = (body: unknown, status: number, headers: HeadersInit) =>
  Response.json(body, { status, headers });

const notAllowed = () =>
  json({ status: "error", message: "url not allowed" }, 400, NO_STORE);

/** The JSON answer for GET /api/ogp?url=... (without CORS). */
async function answer(
  request: Request,
  assets: OgpAssets | undefined,
): Promise<Response> {
  const requestUrl = new URL(request.url);
  const raw = requestUrl.searchParams.get("url");
  if (!raw) {
    return json({ error: "URL parameter is required" }, 400, NO_STORE);
  }
  const selfHost = requestUrl.hostname;
  const own = assets ? ownPage(raw, selfHost) : null;
  const target = own ?? checkTarget(raw, selfHost);
  if (!target) {
    return notAllowed();
  }

  let data: Ogp;
  try {
    const page =
      own && assets
        ? await readOwnPage(assets, own)
        : await fetchPage(target, selfHost);
    data = parseOgp(page.html, page.url);
  } catch (error) {
    if (isBlockedTarget(error)) {
      return notAllowed();
    }
    console.error(
      "Error fetching OGP data:",
      target.hostname,
      error instanceof Error ? error.message : error,
    );
    return json(
      { status: "error", message: "failed to fetch metadata" },
      502,
      NO_STORE,
    );
  }
  if (!data.title) {
    return json(
      { status: "error", message: "incomplete metadata" },
      502,
      NO_STORE,
    );
  }
  return json(data, 200, CACHED);
}

/**
 * Makes the handler of the OGP API. It answers GET (and HEAD) with the page's OGP / Twitter Card
 * values as JSON in the shape mk-link-card takes, and OPTIONS with a CORS preflight; other
 * methods get 405. Every target and redirect is checked before it is fetched (http(s) only, no
 * loopback / private / reserved addresses, not the request's own host).
 */
export function createOgpHandler(options: OgpHandlerOptions = {}): OgpHandler {
  const { allowedOrigins, assets } = options;
  return async (request) => {
    const origin = allowedOrigin(
      request.headers.get("Origin") ?? "",
      allowedOrigins,
    );
    if (request.method === "OPTIONS") {
      const headers = new Headers();
      if (origin) {
        headers.set("Access-Control-Allow-Origin", origin);
      }
      headers.append("Vary", "Origin");
      headers.set("Access-Control-Allow-Methods", ALLOW_METHODS);
      const requested = request.headers.get("Access-Control-Request-Headers");
      if (requested) {
        headers.set(
          "Access-Control-Allow-Headers",
          requested
            .split(",")
            .map((h) => h.trim())
            .join(","),
        );
        headers.append("Vary", "Access-Control-Request-Headers");
      }
      return new Response(null, {
        status: 204,
        statusText: "No Content",
        headers,
      });
    }
    const res =
      request.method === "GET" || request.method === "HEAD"
        ? await answer(request, assets)
        : json({ status: "error", message: "method not allowed" }, 405, {
            ...NO_STORE,
            Allow: "GET, HEAD, OPTIONS",
          });
    if (origin) {
      res.headers.set("Access-Control-Allow-Origin", origin);
    }
    res.headers.append("Vary", "Origin");
    return res;
  };
}
