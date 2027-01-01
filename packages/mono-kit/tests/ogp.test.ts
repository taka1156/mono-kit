// @vitest-environment node
// mono-kit/ogp on a server (no DOM globals). fetch is replaced per test, so nothing goes out to
// the network; the assets are a table of pages.
import { createOgpHandler } from "mono-kit/ogp";
import type { OgpHandlerOptions } from "mono-kit/ogp";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";

const SELF = "https://api.example.org";

type Page = () => Response;
type Seen = { url: string; init: RequestInit | undefined };

/** Replaces fetch with a table of URL -> Response factory; records the URLs fetched. */
function stub(pages: Record<string, Page>): Array<Seen> {
  const seen: Array<Seen> = [];
  vi.stubGlobal(
    "fetch",
    async (input: URL | RequestInfo, init?: RequestInit) => {
      const url =
        typeof input === "object" && "url" in input ? input.url : String(input);
      seen.push({ url, init });
      const page = pages[url];
      if (!page) {
        throw new Error(`unexpected fetch ${url}`);
      }
      return page();
    },
  );
  return seen;
}

/** Replaces fetch with one that answers every URL with the same page. */
function stubAll(page: Page): Array<string> {
  const seen: Array<string> = [];
  vi.stubGlobal("fetch", async (input: URL | RequestInfo) => {
    seen.push(
      typeof input === "object" && "url" in input ? input.url : String(input),
    );
    return page();
  });
  return seen;
}

/** Assets answering from a table of path -> Response factory; records the URLs asked. */
function assets(pages: Record<string, Page>) {
  const asked: Array<string> = [];
  return {
    asked,
    assets: {
      fetch: async (request: Request) => {
        asked.push(request.url);
        const page = pages[new URL(request.url).pathname];
        return page ? page() : new Response("not found", { status: 404 });
      },
    },
  };
}

const html = (body: string) => () =>
  new Response(body, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
const redirect = (to: string) => () =>
  new Response(null, { status: 302, headers: { Location: to } });

const api = (
  target: string | null,
  options: OgpHandlerOptions = {},
  init: RequestInit = {},
) =>
  createOgpHandler(options)(
    new Request(
      target === null
        ? `${SELF}/api/ogp`
        : `${SELF}/api/ogp?url=${encodeURIComponent(target)}`,
      init,
    ),
  );

const PAGE = `<!doctype html><html><head>
<title>Fallback title</title>
<meta property="og:title" content="Example title">
<meta property="og:description" content="Example description">
<meta property="og:image" content="/img/card.png">
<meta property="og:url" content="https://example.com/post">
<meta name="twitter:card" content="summary_large_image">
</head><body></body></html>`;

const OWN_PAGE = `<!doctype html><html><head>
<meta property="og:title" content="Own title">
<meta property="og:description" content="Own description">
<meta property="og:image" content="/ogp.png">
</head><body></body></html>`;

const NOT_ALLOWED = { status: "error", message: "url not allowed" };
const CACHED = "public, max-age=3600, s-maxage=3600, stale-if-error=86400";

let logged: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("GET", () => {
  it("returns the values in mk-link-card shape, cacheable", async () => {
    const seen = stub({ "https://example.com/post": html(PAGE) });
    const res = await api("https://example.com/post");
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("application/json");
    expect(await res.json()).toStrictEqual({
      title: "Example title",
      description: "Example description",
      image: "https://example.com/img/card.png",
      url: "https://example.com/post",
      cardType: "summary_large_image",
      error: "",
    });
    expect(res.headers.get("cache-control")).toBe(CACHED);
    expect(res.headers.get("cache-tag")).toBe("ogp-data");
    expect(seen).toHaveLength(1);
    expect(seen[0].init?.redirect).toBe("manual");
    expect(seen[0].init?.headers).toStrictEqual({
      Accept: "text/html,application/xhtml+xml",
      "User-Agent": "mono-kit-ogp/1.0 (+https://api.example.org)",
    });
  });

  it("answers HEAD like GET", async () => {
    stub({ "https://example.com/post": html(PAGE) });
    const res = await api("https://example.com/post", {}, { method: "HEAD" });
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe(CACHED);
  });

  it("is 400 without url or with an empty one, not cached", async () => {
    const seen = stub({});
    for (const target of [null, ""]) {
      const res = await api(target);
      expect(res.status, String(target)).toBe(400);
      expect(await res.json()).toStrictEqual({
        error: "URL parameter is required",
      });
      expect(res.headers.get("cache-control")).toBe("no-store");
    }
    expect(seen).toHaveLength(0);
  });
});

describe("targets", () => {
  it("fetches public http(s) URLs", async () => {
    const seen = stubAll(html(PAGE));
    const urls = [
      "https://example.com/",
      "http://example.com:8080/a?b=c",
      "https://8.8.8.8/",
      "https://[2606:4700:4700::1111]/",
      "https://sub.example.co.jp/",
      "http://172.32.0.1/",
    ];
    for (const u of urls) {
      expect((await api(u)).status, u).toBe(200);
    }
    expect(seen).toStrictEqual(urls);
  });

  it.each([
    [
      "other schemes, credentials and bad URLs",
      [
        "ftp://example.com/",
        "file:///etc/passwd",
        "javascript:alert(1)",
        "data:text/html,x",
        "not a url",
        "https://user:pass@example.com/",
        "//example.com/",
      ],
    ],
    [
      "loopback, private, link-local and reserved IPv4 in any spelling",
      [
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
        "http://192.0.2.1/",
        "http://224.0.0.1/",
        "http://255.255.255.255/",
      ],
    ],
    [
      "loopback, private, mapped and tunnelling IPv6",
      [
        "http://[::1]/",
        "http://[::]/",
        "http://[fc00::1]/",
        "http://[fd12:3456::1]/",
        "http://[fe80::1]/",
        "http://[fec0::1]/",
        "http://[ff02::1]/",
        "http://[::ffff:127.0.0.1]/",
        "http://[::ffff:10.0.0.1]/",
        "http://[2001:db8::1]/",
        "http://[64:ff9b::a00:1]/",
        "http://[2002:7f00:1::]/",
      ],
    ],
    [
      "localhost, intranet names and the own host",
      [
        "http://localhost/",
        "http://LOCALHOST./",
        "http://app.localhost/",
        "http://intranet/",
        `${SELF}/`,
        "https://API.example.org./x",
      ],
    ],
  ])("refuses %s without fetching", async (_, urls) => {
    const seen = stub({});
    for (const u of urls) {
      const res = await api(u);
      expect(res.status, u).toBe(400);
      expect(await res.json(), u).toStrictEqual(NOT_ALLOWED);
      expect(res.headers.get("cache-control"), u).toBe("no-store");
    }
    expect(seen).toHaveLength(0);
  });
});

describe("redirects", () => {
  it("follows public redirects and answers with the final page", async () => {
    const seen = stub({
      "https://example.com/a": redirect("/b"),
      "https://example.com/b": html("<title>B</title>"),
    });
    const res = await api("https://example.com/a");
    expect(res.status).toBe(200);
    expect((await res.json()).url).toBe("https://example.com/b");
    expect(seen.map((s) => s.url)).toStrictEqual([
      "https://example.com/a",
      "https://example.com/b",
    ]);
  });

  it("refuses a redirect to a private address or the own host without fetching it", async () => {
    for (const to of ["http://127.0.0.1/admin", `${SELF}/`]) {
      const seen = stub({ "https://example.com/go": redirect(to) });
      const res = await api("https://example.com/go");
      expect(res.status, to).toBe(400);
      expect(await res.json(), to).toStrictEqual(NOT_ALLOWED);
      expect(
        seen.map((s) => s.url),
        to,
      ).toStrictEqual(["https://example.com/go"]);
    }
  });

  it("is 502 after more than 5 redirects and for one without Location", async () => {
    const pages: Record<string, Page> = {
      "https://example.com/broken": () => new Response(null, { status: 302 }),
    };
    for (let i = 0; i < 10; i++) {
      pages[`https://example.com/${i}`] = redirect(`/${i + 1}`);
    }
    const seen = stub(pages);
    const many = await api("https://example.com/0");
    expect(many.status).toBe(502);
    expect(seen).toHaveLength(6);
    const broken = await api("https://example.com/broken");
    expect(broken.status).toBe(502);
    expect(await broken.json()).toStrictEqual({
      status: "error",
      message: "failed to fetch metadata",
    });
  });
});

describe("failures", () => {
  it("is 502, not cached, for upstream errors, non-HTML, network errors and pages without a title", async () => {
    stub({
      "https://example.com/404": () =>
        new Response("no", {
          status: 404,
          headers: { "Content-Type": "text/html" },
        }),
      "https://example.com/pdf": () =>
        new Response("%PDF", {
          headers: { "Content-Type": "application/pdf" },
        }),
      "https://example.com/down": () => {
        throw new TypeError("network down");
      },
      "https://example.com/empty": html("<html><head></head></html>"),
    });
    for (const [path, message] of [
      ["404", "failed to fetch metadata"],
      ["pdf", "failed to fetch metadata"],
      ["down", "failed to fetch metadata"],
      ["empty", "incomplete metadata"],
    ]) {
      const res = await api(`https://example.com/${path}`);
      expect(res.status, path).toBe(502);
      expect(await res.json(), path).toStrictEqual({
        status: "error",
        message,
      });
      expect(res.headers.get("cache-control"), path).toBe("no-store");
    }
    expect(logged).toHaveBeenCalledWith(
      "Error fetching OGP data:",
      "example.com",
      "status 404",
    );
  });

  it("stops reading the page after 1 MB", async () => {
    const encoder = new TextEncoder();
    const chunks = [
      `<html><head><!--${"x".repeat(1024 * 1024)}-->`,
      "<title>Late</title></head></html>",
    ];
    stub({
      "https://example.com/big": () =>
        new Response(
          new ReadableStream({
            pull(controller) {
              const chunk = chunks.shift();
              if (chunk === undefined) {
                controller.close();
              } else {
                controller.enqueue(encoder.encode(chunk));
              }
            },
          }),
          { headers: { "Content-Type": "text/html" } },
        ),
    });
    const res = await api("https://example.com/big");
    expect(res.status).toBe(502);
    expect(await res.json()).toStrictEqual({
      status: "error",
      message: "incomplete metadata",
    });
  });
});

/** The answer for a page with this HTML. */
const page = async (body: string) => {
  stub({ "https://example.com/page": html(body) });
  return api("https://example.com/page");
};

describe("values", () => {
  it("falls back to twitter: tags, the description meta and <title>", async () => {
    const twitter = await page(
      '<title>T</title><meta name="twitter:title" content="TW"><meta name="twitter:image" content="https://cdn.example.com/a.png"><meta name="twitter:url" content="/canonical"><meta name="description" content="D">',
    );
    expect(await twitter.json()).toStrictEqual({
      title: "TW",
      description: "D",
      image: "https://cdn.example.com/a.png",
      url: "https://example.com/canonical",
      cardType: "summary",
      error: "",
    });
    const bare = await page("<title> Only title </title>");
    expect(await bare.json()).toStrictEqual({
      title: "Only title",
      description: "",
      image: "",
      url: "https://example.com/page",
      cardType: "summary",
      error: "",
    });
  });

  it("keeps only http(s) URLs in url and image", async () => {
    const res = await page(
      '<meta property="og:title" content="x"><meta property="og:url" content="javascript:alert(1)"><meta property="og:image" content="data:image/png;base64,AA">',
    );
    const { url, image } = await res.json();
    expect(url).toBe("https://example.com/page");
    expect(image).toBe("");
  });
});

describe("own host", () => {
  it("reads own pages from the assets, not over the network", async () => {
    const seen = stub({});
    const own = assets({ "/": html(OWN_PAGE) });
    const res = await api(`${SELF}/`, { assets: own.assets });
    expect(res.status).toBe(200);
    expect(await res.json()).toStrictEqual({
      title: "Own title",
      description: "Own description",
      image: `${SELF}/ogp.png`,
      url: `${SELF}/`,
      cardType: "summary",
      error: "",
    });
    expect(res.headers.get("cache-control")).toBe(CACHED);
    expect(own.asked).toStrictEqual([`${SELF}/`]);
    expect(seen).toHaveLength(0);
  });

  it("follows the assets' redirects only within the own host", async () => {
    stub({});
    const ok = assets({
      "/catalog.html": redirect("/catalog"),
      "/catalog": html(OWN_PAGE),
    });
    const res = await api(`${SELF}/catalog.html`, { assets: ok.assets });
    expect(res.status).toBe(200);
    expect((await res.json()).url).toBe(`${SELF}/catalog`);
    expect(ok.asked).toStrictEqual([`${SELF}/catalog.html`, `${SELF}/catalog`]);

    const away = assets({ "/go": redirect("https://example.com/") });
    const refused = await api(`${SELF}/go`, { assets: away.assets });
    expect(refused.status).toBe(400);
    expect(await refused.json()).toStrictEqual(NOT_ALLOWED);
    expect(away.asked).toStrictEqual([`${SELF}/go`]);
  });

  it("refuses own URLs under /api/ and all own URLs without assets", async () => {
    const seen = stub({});
    const own = assets({ "/": html(OWN_PAGE) });
    const api1 = await api(`${SELF}/api/ogp?url=x`, { assets: own.assets });
    expect(api1.status).toBe(400);
    expect(own.asked).toHaveLength(0);
    const none = await api(`${SELF}/`);
    expect(none.status).toBe(400);
    expect(await none.json()).toStrictEqual(NOT_ALLOWED);
    expect(seen).toHaveLength(0);
  });

  it("is 502 for a missing own page", async () => {
    stub({});
    const res = await api(`${SELF}/nothing`, { assets: assets({}).assets });
    expect(res.status).toBe(502);
    expect(res.headers.get("cache-control")).toBe("no-store");
  });
});

/** Access-Control-Allow-Origin of a successful answer to a request from an origin. */
const origin = async (allowedOrigins: string | undefined, from: string) => {
  stub({ "https://example.com/post": html(PAGE) });
  const res = await api(
    "https://example.com/post",
    { allowedOrigins },
    { headers: { Origin: from } },
  );
  expect(res.status).toBe(200);
  expect(res.headers.get("vary")).toBe("Origin");
  return res.headers.get("access-control-allow-origin");
};

describe("CORS", () => {
  it("allows exact origins, subdomain wildcards and *", async () => {
    const list = " https://example.com , https://*.example.net";
    expect(await origin(list, "https://example.com")).toBe(
      "https://example.com",
    );
    expect(await origin(list, "https://a.example.net")).toBe(
      "https://a.example.net",
    );
    expect(await origin(list, "https://a.b.example.net")).toBe(
      "https://a.b.example.net",
    );
    expect(await origin("*", "https://any.test")).toBe("*");
  });

  it("allows no other origin, and none when allowedOrigins is unset or empty", async () => {
    const list = "https://example.com, https://*.example.net";
    for (const from of [
      "https://example.net",
      "http://a.example.net",
      "https://evilexample.net",
      "https://example.com.evil.test",
    ]) {
      expect(await origin(list, from), from).toBeNull();
    }
    expect(await origin(undefined, "https://example.com")).toBeNull();
    expect(await origin("", "https://example.com")).toBeNull();
  });

  it("puts the CORS headers on errors too", async () => {
    stub({});
    const res = await api(
      "http://127.0.0.1/",
      { allowedOrigins: "https://example.com" },
      { headers: { Origin: "https://example.com" } },
    );
    expect(res.status).toBe(400);
    expect(res.headers.get("access-control-allow-origin")).toBe(
      "https://example.com",
    );
    expect(res.headers.get("vary")).toBe("Origin");
  });

  it("answers a preflight with 204 and the allowed methods and headers, without fetching", async () => {
    const seen = stub({});
    const res = await api(
      "https://example.com/post",
      { allowedOrigins: "https://example.com" },
      {
        method: "OPTIONS",
        headers: {
          Origin: "https://example.com",
          "Access-Control-Request-Method": "GET",
          "Access-Control-Request-Headers": "x-a, X-B",
        },
      },
    );
    expect(res.status).toBe(204);
    expect(await res.text()).toBe("");
    expect(Object.fromEntries(res.headers)).toStrictEqual({
      "access-control-allow-origin": "https://example.com",
      "access-control-allow-methods": "GET,OPTIONS",
      "access-control-allow-headers": "x-a,X-B",
      vary: "Origin, Access-Control-Request-Headers",
    });
    expect(seen).toHaveLength(0);
  });

  it("answers a preflight from another origin without Access-Control-Allow-Origin", async () => {
    const res = await api(
      null,
      { allowedOrigins: "https://example.com" },
      { method: "OPTIONS", headers: { Origin: "https://other.test" } },
    );
    expect(res.status).toBe(204);
    expect(Object.fromEntries(res.headers)).toStrictEqual({
      "access-control-allow-methods": "GET,OPTIONS",
      vary: "Origin",
    });
  });
});

describe("other methods", () => {
  it("are 405 with Allow, not cached, without fetching", async () => {
    const seen = stub({});
    const res = await api(
      "https://example.com/post",
      { allowedOrigins: "https://example.com" },
      { method: "POST", headers: { Origin: "https://example.com" } },
    );
    expect(res.status).toBe(405);
    expect(res.headers.get("allow")).toBe("GET, HEAD, OPTIONS");
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(res.headers.get("access-control-allow-origin")).toBe(
      "https://example.com",
    );
    expect(await res.json()).toStrictEqual({
      status: "error",
      message: "method not allowed",
    });
    expect(seen).toHaveLength(0);
  });
});
