import { defineConfig, loadEnv } from 'vite';

// Absolute URL of the published catalog (e.g. https://example.com/mono-kit/), used for the
// OGP tags in index.html. The site build (apps/worker) passes SITE_URL; without it the tags fall back to '/'.
const { SITE_URL } = loadEnv('', '.', 'SITE_URL');
const siteUrl = SITE_URL ? SITE_URL.replace(/\/?$/, '/') : '/';

// The catalog (src/index.html) is the entry; `pnpm build` writes it to dist/. The components and
// tokens come from the mono-kit workspace package (its sources, bundled here).
export default defineConfig({
  root: 'src',
  plugins: [
    {
      name: 'site-url',
      transformIndexHtml: { order: 'pre', handler: (html) => html.replaceAll('%SITE_URL%', siteUrl) },
    },
  ],
  // Relative asset URLs, so the built catalog works under any path.
  base: './',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    // Browsers with light-dark() (the tokens rely on it). Without this, minification
    // rewrites light-dark() into --lightningcss-* variable fallbacks.
    cssTarget: ['chrome123', 'edge123', 'firefox120', 'safari17.5'],
  },
});
