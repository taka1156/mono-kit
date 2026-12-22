import { defineConfig } from 'vite';

// The catalog (src/index.html) is the entry; `npm run build` writes it to dist/.
export default defineConfig({
  root: 'src',
  // Relative asset URLs, so the built catalog works under any path (GitHub Pages serves it
  // under /<repository>/, not at the site root).
  base: './',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    // Browsers with light-dark() (the tokens rely on it). Without this, minification
    // rewrites light-dark() into --lightningcss-* variable fallbacks.
    cssTarget: ['chrome123', 'edge123', 'firefox120', 'safari17.5'],
  },
});
