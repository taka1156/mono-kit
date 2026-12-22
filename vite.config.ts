import { defineConfig } from 'vite';
import UnoCSS from 'unocss/vite';

// The catalog (src/index.html) is the entry; `npm run build` writes it to dist/.
export default defineConfig({
  root: 'src',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
    // Browsers with light-dark() (the tokens rely on it). Without this, minification
    // rewrites light-dark() into --lightningcss-* variable fallbacks.
    cssTarget: ['chrome123', 'edge123', 'firefox120', 'safari17.5'],
  },
  // shadow-dom mode: each component's utilities are injected into its own shadow root
  // through the `@unocss-placeholder` in its css`` styles.
  plugins: [UnoCSS({ mode: 'shadow-dom' })],
});
