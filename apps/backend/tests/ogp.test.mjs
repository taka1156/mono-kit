// pnpm test (in apps/backend): the OGP API (/api/ogp) and its URL checks. fetch is replaced by a
// stub per test, so nothing goes out to the network.
import { afterEach, expect, test } from "vite-plus/test";
import app from "../src/index.ts";
import { allowedOrigin, checkTarget, ownPage, parseOgp } from "../src/ogp.ts";

const SELF = "https://api.example.org";
const env = { ASSETS: { fetch: async () => new Response("asset") } };
const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

/** Replaces fetch with a table of URL -> Response factory; records the URLs fetched. */
function stub(pages) {
  const seen = [];
  globalThis.fetch = async (input, init) => {
    const url =
      typeof input === "object" && "url" in input ? input.url : String(input);
    seen.push({ url, init });
    const page = pages[url];
    if (!page) {
      throw new Error(`unexpected fetch ${url}`);
    }
    return page();
  };
  return seen;
}
const html = (body) => () =>
  new Response(body, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
const redirect = (to) => () =>
  new Response(null, { status: 302, headers: { Location: to } });
const api = (target, headers = {}, bindings = env) =>
  app.request(
    `${SELF}/api/ogp?url=${encodeURIComponent(target)}`,
    { headers },
    bindings,
  );

const PAGE = `<!doctype html><html><head>
<title>Fallback title</title>
<meta property="og:title" content="Example title">
<meta property="og:description" content="Example description">
<meta property="og:image" content="/img/card.png">
<meta property="og:url" content="https://example.com/post">
<meta name="twitter:card" content="summary_large_image">
</head><body></body></html>`;

test("checkTarget allows public http(s) URLs", () => {
  for (const u of [
    "https://example.com/",
    "http://example.com:8080/a?b=c",
    "https://8.8.8.8/",
    "https://[2606:4700:4700::1111]/",
    "https://sub.example.co.jp",
  ]) {
    expect(checkTarget(u, "api.example.org"), u).toBeTruthy();
  }
});

test("checkTarget refuses other schemes, credentials and bad URLs", () => {
  for (const u of [
    "ftp://example.com/",
    "file:///etc/passwd",
    "javascript:alert(1)",
    "data:text/html,x",
    "not a url",
    "https://user:pass@example.com/",
    "//example.com/",
  ]) {
    expect(checkTarget(u, "api.example.org"), u).toBeNull();
  }
});

test("checkTarget refuses loopback, private, link-local and reserved IPv4 (in any spelling)", () => {
  for (const u of [
    "http://127.0.0.1/",
    "http://127.1/",
    "http://2130706433/",
    "http://0x7f000001/",
    "http://0177.0.0.1/",
    "http://0.0.0.0/",
    "http://10.1.2.3/",
    "http://172.16.0.1/",
    "http://172.31.255.255/",
    "http://192.168.1.1/",
    "http://169.254.169.254/latest/meta-data/",
    "http://100.64.0.1/",
    "http://198.18.0.1/",
    "http://224.0.0.1/",
    "http://255.255.255.255/",
  ]) {
    expect(checkTarget(u, "api.example.org"), u).toBeNull();
  }
  expect(
    checkTarget("http://172.32.0.1/", "api.example.org"),
    "just outside 172.16.0.0/12",
  ).toBeTruthy();
});

test("checkTarget refuses loopback, private and mapped IPv6", () => {
  for (const u of [
    "http://[::1]/",
    "http://[::]/",
    "http://[fc00::1]/",
    "http://[fd12:3456::1]/",
    "http://[fe80::1]/",
    "http://[ff02::1]/",
    "http://[::ffff:127.0.0.1]/",
    "http://[::ffff:10.0.0.1]/",
    "http://[64:ff9b::a00:1]/",
    "http://[2002:7f00:1::]/",
  ]) {
    expect(checkTarget(u, "api.example.org"), u).toBeNull();
  }
});

test("checkTarget refuses localhost, intranet names and the Worker itself", () => {
  for (const u of [
    "http://localhost/",
    "http://LOCALHOST./",
    "http://app.localhost/",
    "http://intranet/",
    "https://api.example.org/",
    "https://API.example.org./x",
  ]) {
    expect(checkTarget(u, "api.example.org"), u).toBeNull();
  }
});

test("allowedOrigin matches exact origins, subdomain wildcards and *", () => {
  const list = "https://example.com, https://*.example.net";
  expect(allowedOrigin("https://example.com", list)).toBe(
    "https://example.com",
  );
  expect(allowedOrigin("https://a.example.net", list)).toBe(
    "https://a.example.net",
  );
  expect(allowedOrigin("https://a.b.example.net", list)).toBe(
    "https://a.b.example.net",
  );
  expect(allowedOrigin("https://example.net", list)).toBeNull();
  expect(allowedOrigin("http://a.example.net", list)).toBeNull();
  expect(allowedOrigin("https://evilexample.net", list)).toBeNull();
  expect(allowedOrigin("https://example.com.evil.test", list)).toBeNull();
  expect(allowedOrigin("https://example.com", "")).toBeNull();
  expect(allowedOrigin("https://example.com", undefined)).toBeNull();
  expect(allowedOrigin("https://any.test", "*")).toBe("*");
});

test("parseOgp falls back to twitter: tags and <title>, and keeps only http(s) URLs", () => {
  const base = new URL("https://example.com/page");
  const twitter = parseOgp(
    '<title>T</title><meta name="twitter:title" content="TW"><meta name="twitter:image" content="https://cdn.example.com/a.png"><meta name="description" content="D">',
    base,
  );
  expect(twitter).toStrictEqual({
    title: "TW",
    description: "D",
    image: "https://cdn.example.com/a.png",
    url: "https://example.com/page",
    cardType: "summary",
    error: "",
  });
  const bare = parseOgp("<title> Only title </title>", base);
  expect(bare.title).toBe("Only title");
  expect(bare.image).toBe("");
  const evil = parseOgp(
    '<meta property="og:title" content="x"><meta property="og:url" content="javascript:alert(1)"><meta property="og:image" content="data:image/png;base64,AA">',
    base,
  );
  expect(evil.url).toBe("https://example.com/page");
  expect(evil.image).toBe("");
});

test("GET /api/ogp returns the values in mk-link-card shape, cacheable", async () => {
  const seen = stub({ "https://example.com/post": html(PAGE) });
  const res = await api("https://example.com/post");
  expect(res.status).toBe(200);
  expect(await res.json()).toStrictEqual({
    title: "Example title",
    description: "Example description",
    image: "https://example.com/img/card.png",
    url: "https://example.com/post",
    cardType: "summary_large_image",
    error: "",
  });
  expect(res.headers.get("cache-control")).toMatch(/max-age=3600/);
  expect(seen.length).toBe(1);
  expect(seen[0].init.redirect).toBe("manual");
  expect(seen[0].init.headers["User-Agent"]).toBe(
    "mono-kit-ogp/1.0 (+https://api.example.org)",
  );
});

test("GET /api/ogp without url is 400", async () => {
  const res = await app.request(`${SELF}/api/ogp`, {}, env);
  expect(res.status).toBe(400);
  expect(res.headers.get("cache-control")).toBe("no-store");
});

test("GET /api/ogp refuses blocked targets without fetching", async () => {
  const seen = stub({});
  for (const u of [
    "http://169.254.169.254/latest/meta-data/",
    "http://localhost:8787/",
    "file:///etc/passwd",
    `${SELF}/api/ogp?url=x`,
  ]) {
    const res = await api(u);
    expect(res.status, u).toBe(400);
    expect(await res.json()).toStrictEqual({
      status: "error",
      message: "url not allowed",
    });
    expect(res.headers.get("cache-control")).toBe("no-store");
  }
  expect(seen.length).toBe(0);
});

test("GET /api/ogp follows public redirects and refuses one to a private address", async () => {
  stub({
    "https://example.com/a": redirect("/b"),
    "https://example.com/b": html(PAGE),
  });
  const ok = await api("https://example.com/a");
  expect(ok.status).toBe(200);

  const seen = stub({
    "https://example.com/go": redirect("http://127.0.0.1/admin"),
  });
  const bad = await api("https://example.com/go");
  expect(bad.status).toBe(400);
  expect(seen.map((s) => s.url)).toStrictEqual(["https://example.com/go"]);
});

test("GET /api/ogp stops after too many redirects", async () => {
  const pages = {};
  for (let i = 0; i < 10; i++) {
    pages[`https://example.com/${i}`] = redirect(`/${i + 1}`);
  }
  stub(pages);
  const res = await api("https://example.com/0");
  expect(res.status).toBe(502);
});

test("GET /api/ogp: upstream errors, non-HTML and pages without a title are 502, not cached", async () => {
  stub({
    "https://example.com/404": () =>
      new Response("no", {
        status: 404,
        headers: { "Content-Type": "text/html" },
      }),
    "https://example.com/pdf": () =>
      new Response("%PDF", { headers: { "Content-Type": "application/pdf" } }),
    "https://example.com/empty": html("<html><head></head></html>"),
  });
  for (const path of ["404", "pdf", "empty"]) {
    const res = await api(`https://example.com/${path}`);
    expect(res.status, path).toBe(502);
    expect(res.headers.get("cache-control"), path).toBe("no-store");
  }
  globalThis.fetch = async () => {
    throw new TypeError("network down");
  };
  expect((await api("https://example.com/down")).status).toBe(502);
});

test("GET /api/ogp: CORS only for origins in OGP_ALLOWED_ORIGINS", async () => {
  const withOrigins = { ...env, OGP_ALLOWED_ORIGINS: "https://*.example.com" };
  stub({ "https://example.com/post": html(PAGE) });
  const allowed = await api(
    "https://example.com/post",
    { Origin: "https://blog.example.com" },
    withOrigins,
  );
  expect(allowed.headers.get("access-control-allow-origin")).toBe(
    "https://blog.example.com",
  );
  // Workers Caching keys variants on Vary, so a cached answer for one origin is not served to another.
  expect(allowed.headers.get("vary") ?? "").toMatch(/Origin/);
  stub({ "https://example.com/post": html(PAGE) });
  const other = await api(
    "https://example.com/post",
    { Origin: "https://other.test" },
    withOrigins,
  );
  expect(other.headers.get("access-control-allow-origin")).toBeNull();
  stub({ "https://example.com/post": html(PAGE) });
  const unset = await api("https://example.com/post", {
    Origin: "https://blog.example.com",
  });
  expect(unset.headers.get("access-control-allow-origin")).toBeNull();
});

/** Bindings whose ASSETS answers from a table of path -> Response factory; records the URLs asked. */
function assets(pages) {
  const asked = [];
  return {
    asked,
    env: {
      ASSETS: {
        fetch: async (request) => {
          asked.push(request.url);
          const page = pages[new URL(request.url).pathname];
          return page ? page() : new Response("not found", { status: 404 });
        },
      },
    },
  };
}

const OWN_PAGE = `<!doctype html><html><head>
<meta property="og:title" content="Own title">
<meta property="og:description" content="Own description">
<meta property="og:image" content="/ogp.png">
</head><body></body></html>`;

test("ownPage takes http(s) URLs on the Worker's own host, outside /api/", () => {
  for (const u of [
    "https://api.example.org/",
    "https://API.example.org./catalog",
    "http://api.example.org/ogp?x=1",
  ]) {
    expect(ownPage(u, "api.example.org"), u).toBeTruthy();
  }
  for (const u of [
    "https://example.com/",
    "https://sub.api.example.org/",
    "https://api.example.org/api/ogp?url=x",
    "https://user:pass@api.example.org/",
    "ftp://api.example.org/",
    "not a url",
  ]) {
    expect(ownPage(u, "api.example.org"), u).toBeNull();
  }
});

test("GET /api/ogp reads the Worker's own pages from the assets, not over the network", async () => {
  const seen = stub({});
  const own = assets({ "/": html(OWN_PAGE) });
  const res = await api(`${SELF}/`, {}, own.env);
  expect(res.status).toBe(200);
  expect(await res.json()).toStrictEqual({
    title: "Own title",
    description: "Own description",
    image: `${SELF}/ogp.png`,
    url: `${SELF}/`,
    cardType: "summary",
    error: "",
  });
  expect(res.headers.get("cache-control")).toMatch(/max-age=3600/);
  expect(own.asked).toStrictEqual([`${SELF}/`]);
  expect(seen.length).toBe(0);
});

test("GET /api/ogp follows the assets' redirects only within the own host", async () => {
  stub({});
  const ok = assets({
    "/catalog.html": redirect("/catalog"),
    "/catalog": html(OWN_PAGE),
  });
  const res = await api(`${SELF}/catalog.html`, {}, ok.env);
  expect(res.status).toBe(200);
  expect((await res.json()).url).toBe(`${SELF}/catalog`);
  expect(ok.asked).toStrictEqual([`${SELF}/catalog.html`, `${SELF}/catalog`]);

  const away = assets({ "/go": redirect("https://example.com/") });
  expect((await api(`${SELF}/go`, {}, away.env)).status).toBe(400);
  expect(away.asked).toStrictEqual([`${SELF}/go`]);
});

test("GET /api/ogp: a missing own page is 502, and a redirect from elsewhere to the own host stays refused", async () => {
  stub({});
  const own = assets({});
  const missing = await api(`${SELF}/nothing`, {}, own.env);
  expect(missing.status).toBe(502);
  expect(missing.headers.get("cache-control")).toBe("no-store");

  const seen = stub({ "https://example.com/go": redirect(`${SELF}/`) });
  const into = assets({ "/": html(OWN_PAGE) });
  const res = await api("https://example.com/go", {}, into.env);
  expect(res.status).toBe(400);
  expect(seen.map((s) => s.url)).toStrictEqual(["https://example.com/go"]);
  expect(into.asked.length).toBe(0);
});

test("other paths go to the static assets", async () => {
  const res = await app.request(`${SELF}/cp/components.js`, {}, env);
  expect(await res.text()).toBe("asset");
});
