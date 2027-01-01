// The fetch behind mono-kit/ogp (index.ts): fetches a public page and returns its OGP / Twitter
// Card values in the shape mk-link-card takes (title, description, image, url, cardType).
// It fetches on behalf of anyone who calls it, so the target is checked before every request:
// only http(s), no loopback / private / link-local / reserved addresses, not the server's own
// host, and every redirect is checked the same way (redirects are followed by hand). A page on
// the server's own host is read from its static assets instead (ownPage, readOwnPage).
import { load } from "cheerio/slim";

export type Ogp = {
  title: string;
  description: string;
  image: string;
  url: string;
  cardType: string;
  error: string;
};

const MAX_REDIRECTS = 5;
const MAX_BYTES = 1024 * 1024;
const TIMEOUT_MS = 8000;

// IPv4 ranges that are not public (RFC 6890 and friends): [first octets as a number, prefix length].
const V4_BLOCKED: Array<[string, number]> = [
  ["0.0.0.0", 8], // "this network"
  ["10.0.0.0", 8], // private
  ["100.64.0.0", 10], // carrier-grade NAT
  ["127.0.0.0", 8], // loopback
  ["169.254.0.0", 16], // link-local
  ["172.16.0.0", 12], // private
  ["192.0.0.0", 24], // IETF protocol assignments
  ["192.0.2.0", 24], // documentation
  ["192.88.99.0", 24], // 6to4 relay
  ["192.168.0.0", 16], // private
  ["198.18.0.0", 15], // benchmarking
  ["198.51.100.0", 24], // documentation
  ["203.0.113.0", 24], // documentation
  ["224.0.0.0", 4], // multicast
  ["240.0.0.0", 4], // reserved, broadcast
];

const v4ToInt = (ip: string): number | null => {
  const parts = ip.split(".");
  if (
    parts.length !== 4 ||
    !parts.every((p) => /^\d{1,3}$/.test(p) && +p <= 255)
  ) {
    return null;
  }
  return parts.reduce((n, p) => n * 256 + +p, 0);
};

const isBlockedV4 = (ip: string): boolean => {
  const n = v4ToInt(ip);
  if (n === null) {
    return false;
  }
  return V4_BLOCKED.some(([base, bits]) => {
    const size = 2 ** (32 - bits);
    const start = v4ToInt(base);
    return start !== null && n >= start && n < start + size;
  });
};

/** Expands an IPv6 address (without brackets) to 8 groups; null when it is not one. */
const v6Groups = (ip: string): Array<number> | null => {
  let s = ip.toLowerCase();
  // An embedded IPv4 tail (::ffff:1.2.3.4) becomes two groups.
  const v4 = s.match(/(\d+\.\d+\.\d+\.\d+)$/);
  if (v4) {
    const n = v4ToInt(v4[1]);
    if (n === null) {
      return null;
    }
    s = `${s.slice(0, -v4[1].length)}${(n >>> 16).toString(16)}:${(n & 0xff_ff).toString(16)}`;
  }
  const halves = s.split("::");
  if (halves.length > 2) {
    return null;
  }
  const head = halves[0] ? halves[0].split(":") : [];
  const tail = halves.length === 2 && halves[1] ? halves[1].split(":") : [];
  const fill = halves.length === 2 ? 8 - head.length - tail.length : 0;
  if (fill < 0) {
    return null;
  }
  const groups = [...head, ...Array<string>(fill).fill("0"), ...tail];
  if (groups.length !== 8 || !groups.every((g) => /^[0-9a-f]{1,4}$/.test(g))) {
    return null;
  }
  return groups.map((g) => Number.parseInt(g, 16));
};

const isBlockedV6 = (ip: string): boolean => {
  const g = v6Groups(ip);
  if (!g) {
    return true;
  } // not parseable: refuse rather than guess
  if (g.every((x) => x === 0)) {
    return true;
  } // :: unspecified
  if (g.slice(0, 7).every((x) => x === 0) && g[7] === 1) {
    return true;
  } // ::1 loopback
  // IPv4-mapped (::ffff:a.b.c.d) and IPv4-compatible (::a.b.c.d): judge the IPv4 address.
  if (g.slice(0, 5).every((x) => x === 0) && (g[5] === 0xff_ff || g[5] === 0)) {
    return isBlockedV4(`${g[6] >> 8}.${g[6] & 255}.${g[7] >> 8}.${g[7] & 255}`);
  }
  if ((g[0] & 0xfe_00) === 0xfc_00) {
    return true;
  } // fc00::/7 unique local
  if ((g[0] & 0xff_c0) === 0xfe_80) {
    return true;
  } // fe80::/10 link-local
  if ((g[0] & 0xff_c0) === 0xfe_c0) {
    return true;
  } // fec0::/10 site-local (deprecated)
  if ((g[0] & 0xff_00) === 0xff_00) {
    return true;
  } // ff00::/8 multicast
  if (g[0] === 0x20_01 && g[1] === 0x0d_b8) {
    return true;
  } // 2001:db8::/32 documentation
  if (g[0] === 0x00_64 && g[1] === 0xff_9b) {
    return true;
  } // 64:ff9b::/96 NAT64 (may reach any IPv4)
  if (g[0] === 0x20_02) {
    return true;
  } // 2002::/16 6to4 (may reach any IPv4)
  return false;
};

/**
 * The URL to fetch, or null when it may not be fetched. selfHost is the host this server answers
 * on (so it never calls itself). Host names are compared without a trailing dot and in lower case;
 * the URL parser has already turned other IPv4 forms (decimal, hex, short) into dotted decimal.
 */
export function checkTarget(raw: string, selfHost: string): URL | null {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return null;
  }
  if (url.username || url.password) {
    return null;
  }
  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  if (!host) {
    return null;
  }
  if (host === selfHost.toLowerCase().replace(/\.$/, "")) {
    return null;
  }
  if (host === "localhost" || host.endsWith(".localhost")) {
    return null;
  }
  if (host.startsWith("[")) {
    return isBlockedV6(host.slice(1, -1)) ? null : url;
  }
  if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) {
    return isBlockedV4(host) ? null : url;
  }
  // A name with no dot (an intranet name) is not a public site.
  if (!host.includes(".")) {
    return null;
  }
  return url;
}

export class BlockedTarget extends Error {
  override name = "BlockedTarget";
}

/** Whether a thrown value is a BlockedTarget (told by its name: instanceof is not used). */
export const isBlockedTarget = (e: unknown): e is BlockedTarget =>
  e instanceof Error && e.name === "BlockedTarget";

/** Fetches the page, checking the first URL and every redirect; returns the HTML and its final URL. */
export async function fetchPage(
  start: URL,
  selfHost: string,
): Promise<{ html: string; url: URL }> {
  let url = start;
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  for (let hop = 0; ; hop++) {
    const res = await fetch(url, {
      redirect: "manual",
      signal,
      headers: {
        Accept: "text/html,application/xhtml+xml",
        "User-Agent": `mono-kit-ogp/1.0 (+https://${selfHost})`,
      },
    });
    if (res.status >= 300 && res.status < 400) {
      await res.body?.cancel();
      const location = res.headers.get("Location");
      if (!location || hop >= MAX_REDIRECTS) {
        throw new Error("too many or broken redirects");
      }
      const next = checkTarget(new URL(location, url).href, selfHost);
      if (!next) {
        throw new BlockedTarget("redirect to a URL that is not allowed");
      }
      url = next;
      continue;
    }
    return { html: await readHtml(res), url };
  }
}

/**
 * The server's own page (same host as selfHost, outside /api/), or null. Such a URL is not
 * fetched over the network but read from the static assets with readOwnPage, so the server never
 * calls itself.
 */
export function ownPage(raw: string, selfHost: string): URL | null {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    return null;
  }
  if (url.username || url.password) {
    return null;
  }
  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  if (host !== selfHost.toLowerCase().replace(/\.$/, "")) {
    return null;
  }
  if (url.pathname.startsWith("/api/")) {
    return null;
  }
  return url;
}

/**
 * Reads one of the server's own pages from its static assets (such as the ASSETS binding, which
 * does not run the Worker). Redirects from the assets (such as /catalog.html to /catalog) are followed only
 * to another own page.
 */
export async function readOwnPage(
  assets: { fetch(request: Request): Promise<Response> },
  start: URL,
): Promise<{ html: string; url: URL }> {
  let url = start;
  for (let hop = 0; ; hop++) {
    const res = await assets.fetch(
      new Request(url, { headers: { Accept: "text/html" } }),
    );
    if (res.status >= 300 && res.status < 400) {
      await res.body?.cancel();
      const location = res.headers.get("Location");
      if (!location || hop >= MAX_REDIRECTS) {
        throw new Error("too many or broken redirects");
      }
      const next = ownPage(new URL(location, url).href, start.hostname);
      if (!next) {
        throw new BlockedTarget("redirect to a URL that is not allowed");
      }
      url = next;
      continue;
    }
    return { html: await readHtml(res), url };
  }
}

/** The HTML of a successful response (an error for other statuses and types). */
async function readHtml(res: Response): Promise<string> {
  if (!res.ok) {
    await res.body?.cancel();
    throw new Error(`status ${res.status}`);
  }
  const type = res.headers.get("Content-Type") ?? "";
  if (type && !/html/i.test(type)) {
    await res.body?.cancel();
    throw new Error("not an HTML page");
  }
  return readCapped(res);
}

/** Reads at most MAX_BYTES of the body (the head with the meta tags comes first). */
async function readCapped(res: Response): Promise<string> {
  if (!res.body) {
    return "";
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let text = "";
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) {
      break;
    }
    size += value.byteLength;
    text += decoder.decode(value, { stream: true });
    if (size >= MAX_BYTES) {
      await reader.cancel();
      break;
    }
  }
  return text + decoder.decode();
}

/** An absolute http(s) URL resolved against the page, or '' (keeps javascript: and the like out of href / src). */
const webUrl = (value: string | undefined, base: URL): string => {
  if (!value) {
    return "";
  }
  try {
    const u = new URL(value.trim(), base);
    return u.protocol === "http:" || u.protocol === "https:" ? u.href : "";
  } catch {
    return "";
  }
};

/** The OGP / Twitter Card values of a page (same fallbacks as before the move from ogp-card). */
export function parseOgp(html: string, pageUrl: URL): Ogp {
  const $ = load(html);
  const meta = (sel: string) => $(sel).attr("content")?.trim() || "";
  return {
    title:
      meta('meta[property="og:title"]') ||
      meta('meta[name="twitter:title"]') ||
      $("title").first().text().trim(),
    description:
      meta('meta[property="og:description"]') ||
      meta('meta[name="twitter:description"]') ||
      meta('meta[name="description"]'),
    image: webUrl(
      meta('meta[property="og:image"]') || meta('meta[name="twitter:image"]'),
      pageUrl,
    ),
    url:
      webUrl(
        meta('meta[property="og:url"]') || meta('meta[name="twitter:url"]'),
        pageUrl,
      ) || pageUrl.href,
    cardType: meta('meta[name="twitter:card"]') || "summary",
    error: "",
  };
}

/**
 * The origin to put in Access-Control-Allow-Origin, or null. allowed is a comma-separated list
 * (the OGP_ALLOWED_ORIGINS variable): exact origins ("https://example.com"), a wildcard for
 * subdomains ("https://*.example.com", which does not match example.com itself) or "*".
 * Empty: no cross-origin access from browsers (same-origin pages still work).
 */
export function allowedOrigin(
  origin: string,
  allowed: string | undefined,
): string | null {
  if (!origin || !allowed) {
    return null;
  }
  for (const entry of allowed
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)) {
    if (entry === "*") {
      return "*";
    }
    if (entry === origin) {
      return origin;
    }
    const m = entry.match(/^(https?:\/\/)\*\.(.+)$/);
    if (
      m &&
      origin.startsWith(m[1]) &&
      origin.slice(m[1].length).endsWith(`.${m[2]}`)
    ) {
      return origin;
    }
  }
  return null;
}
