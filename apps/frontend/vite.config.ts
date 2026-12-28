import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv, lazyPlugins } from "vite-plus";

// Absolute URL of the published site (e.g. https://example.com/mono-kit/), used for the
// OGP tags in index.html and catalog.html. The site build (apps/backend) passes SITE_URL; without it the tags fall back to '/'.
const { SITE_URL } = loadEnv("", ".", "SITE_URL");
const siteUrl = SITE_URL ? SITE_URL.replace(/\/?$/, "/") : "/";

// The top page (src/index.html, served at /), the catalog (src/catalog.html, served at /catalog) and
// the OGP API sample page (src/ogp.html, served at /ogp) are the entries; `pnpm build` writes them to dist/. The components and
// tokens come from the mono-kit workspace package (its sources, bundled here).
export default defineConfig({
  root: "src",
  plugins: lazyPlugins(() => [
    {
      name: "site-url",
      transformIndexHtml: {
        order: "pre",
        handler: (html) => html.replaceAll("%SITE_URL%", siteUrl),
      },
    },
  ]),
  // Relative asset URLs, so the built catalog works under any path.
  base: "./",
  oxc: {
    jsx: {
      importSource: "hono/jsx",
    },
  },
  build: {
    outDir: "../dist",
    emptyOutDir: true,
    // Browsers with light-dark() (the tokens rely on it). Without this, minification
    // rewrites light-dark() into --lightningcss-* variable fallbacks.
    cssTarget: ["chrome123", "edge123", "firefox120", "safari17.5"],
    rollupOptions: {
      input: {
        index: fileURLToPath(new URL("src/index.html", import.meta.url)),
        catalog: fileURLToPath(new URL("src/catalog.html", import.meta.url)),
        ogp: fileURLToPath(new URL("src/ogp.html", import.meta.url)),
      },
    },
  },
});
