// The Worker in front of the built site (dist-site/, Workers Assets; made by scripts/build-site.mjs).
// Static files, including the distribution under /cp/, are served by Assets with the headers in
// dist-site/_headers; this app only answers /api/* (wrangler.jsonc: assets.run_worker_first).
import { Hono } from "hono";
import type { Context } from "hono";
import { cors } from "hono/cors";
import {
  allowedOrigin,
  checkTarget,
  fetchPage,
  isBlockedTarget,
  ownPage,
  parseOgp,
  readOwnPage,
} from "./ogp.ts";
import type { Ogp } from "./ogp.ts";

type Env = {
  ASSETS: { fetch(request: Request): Promise<Response> };
  /** Origins allowed to call /api/ogp from a browser, comma-separated (see allowedOrigin in ogp.ts). */
  OGP_ALLOWED_ORIGINS?: string;
};

const app = new Hono<{ Bindings: Env }>();

app.use(
  "/api/ogp",
  cors({
    origin: (origin, c: Context<{ Bindings: Env }>) =>
      allowedOrigin(origin, c.env?.OGP_ALLOWED_ORIGINS),
    allowMethods: ["GET", "OPTIONS"],
  }),
);

// Failures are never cached, so a page that works later is not stuck on an error.
const NO_STORE = { "Cache-Control": "no-store" };

app.get("/api/ogp", async (c) => {
  const raw = c.req.query("url");
  if (!raw) {
    return c.json({ error: "URL parameter is required" }, 400, NO_STORE);
  }
  const selfHost = new URL(c.req.url).hostname;
  const own = ownPage(raw, selfHost);
  const target = own ?? checkTarget(raw, selfHost);
  if (!target) {
    return c.json(
      { status: "error", message: "url not allowed" },
      400,
      NO_STORE,
    );
  }

  let data: Ogp;
  try {
    const page = own
      ? await readOwnPage(c.env.ASSETS, own)
      : await fetchPage(target, selfHost);
    data = parseOgp(page.html, page.url);
  } catch (error) {
    if (isBlockedTarget(error)) {
      return c.json(
        { status: "error", message: "url not allowed" },
        400,
        NO_STORE,
      );
    }
    console.error(
      "Error fetching OGP data:",
      target.hostname,
      error instanceof Error ? error.message : error,
    );
    return c.json(
      { status: "error", message: "failed to fetch metadata" },
      502,
      NO_STORE,
    );
  }
  if (!data.title) {
    return c.json(
      { status: "error", message: "incomplete metadata" },
      502,
      NO_STORE,
    );
  }

  return c.json(data, 200, {
    "Cache-Control":
      "public, max-age=3600, s-maxage=3600, stale-if-error=86400",
    "Cache-Tag": "ogp-data",
  });
});

app.all("*", (c) => c.env.ASSETS.fetch(c.req.raw));

export default app;
