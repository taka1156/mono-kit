// pnpm test (in apps/backend): the Worker's routes. /api/ogp is mono-kit/ogp (tested in
// packages/mono-kit/tests/ogp.test.ts); here only its wiring to the bindings is checked. fetch is
// replaced by a stub per test, so nothing goes out to the network.
import { afterEach, expect, test, vi } from "vite-plus/test";
import app from "../src/index.ts";

const SELF = "https://api.example.org";
const PAGE =
  '<title>T</title><meta property="og:title" content="Example title">';
const html = (body) => () =>
  new Response(body, { headers: { "Content-Type": "text/html" } });

/** Bindings whose ASSETS answers from a table of path -> Response factory; records the URLs asked. */
function bindings(pages, vars = {}) {
  const asked = [];
  return {
    asked,
    env: {
      ...vars,
      ASSETS: {
        fetch: async (request) => {
          asked.push(`${request.method} ${request.url}`);
          const page = pages[new URL(request.url).pathname];
          return page ? page() : new Response("not found", { status: 404 });
        },
      },
    },
  };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

test("GET /api/ogp answers from the fetched page, with CORS from OGP_ALLOWED_ORIGINS", async () => {
  vi.stubGlobal("fetch", async () => html(PAGE)());
  const { env } = bindings(
    {},
    { OGP_ALLOWED_ORIGINS: "https://*.example.com" },
  );
  const res = await app.request(
    `${SELF}/api/ogp?url=${encodeURIComponent("https://example.com/post")}`,
    { headers: { Origin: "https://blog.example.com" } },
    env,
  );
  expect(res.status).toBe(200);
  expect((await res.json()).title).toBe("Example title");
  expect(res.headers.get("access-control-allow-origin")).toBe(
    "https://blog.example.com",
  );
  expect(res.headers.get("vary")).toBe("Origin");
});

test("OPTIONS /api/ogp is the preflight", async () => {
  const { env, asked } = bindings({}, { OGP_ALLOWED_ORIGINS: "*" });
  const res = await app.request(
    `${SELF}/api/ogp`,
    { method: "OPTIONS", headers: { Origin: "https://a.test" } },
    env,
  );
  expect(res.status).toBe(204);
  expect(res.headers.get("access-control-allow-origin")).toBe("*");
  expect(asked).toHaveLength(0);
});

test("GET /api/ogp reads the Worker's own pages from ASSETS", async () => {
  const { env, asked } = bindings({ "/": html(PAGE) });
  const res = await app.request(
    `${SELF}/api/ogp?url=${encodeURIComponent(`${SELF}/`)}`,
    {},
    env,
  );
  expect(res.status).toBe(200);
  expect(asked).toStrictEqual([`GET ${SELF}/`]);
});

test("other methods on /api/ogp and other paths go to the static assets", async () => {
  const { env, asked } = bindings({
    "/cp/components.js": () => new Response("asset"),
  });
  const asset = await app.request(`${SELF}/cp/components.js`, {}, env);
  expect(await asset.text()).toBe("asset");
  const post = await app.request(`${SELF}/api/ogp`, { method: "POST" }, env);
  expect(post.status).toBe(404);
  expect(asked).toStrictEqual([
    `GET ${SELF}/cp/components.js`,
    `POST ${SELF}/api/ogp`,
  ]);
});
