// The Worker in front of the built site (dist-site/, Workers Assets; made by scripts/build-site.mjs).
// Static files, including the distribution under /cp/, are served by Assets with the headers in
// dist-site/_headers; this app only answers /api/* (wrangler.jsonc: assets.run_worker_first).
// /api/ogp is the OGP API of mono-kit/ogp.
import { Hono } from "hono";
import { createOgpHandler } from "mono-kit/ogp";

type Env = {
  ASSETS: { fetch(request: Request): Promise<Response> };
  /** Origins allowed to call /api/ogp from a browser, comma-separated (see allowedOrigins of createOgpHandler). */
  OGP_ALLOWED_ORIGINS?: string;
};

const app = new Hono<{ Bindings: Env }>();

app.on(["GET", "OPTIONS"], "/api/ogp", (c) =>
  createOgpHandler({
    allowedOrigins: c.env.OGP_ALLOWED_ORIGINS,
    assets: c.env.ASSETS,
  })(c.req.raw),
);

app.all("*", (c) => c.env.ASSETS.fetch(c.req.raw));

export default app;
