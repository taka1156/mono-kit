// pnpm build (in apps/worker, or at the repository root): builds the site for Workers Assets
// into dist-site/ (not in Git).
//   dist-site/           the catalog (apps/catalog, built with SITE_URL for its OGP tags)
//   dist-site/cp/        the distribution (packages/mono-kit/dist/)
//   dist-site/_headers   CORS and no-cache on /cp/*
//   dist-site/ogp.html   the OGP API sample page (pages/, built here with Vite), served at /ogp (OGP_SAMPLE_PATH)
// Order: the distribution and the catalog are built first (they do not depend on each other),
// then copied here. SITE_URL sets the public site (default below) for both.
import { execFileSync } from 'node:child_process';
import { cpSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { headersFile } from 'mono-kit/kit/docs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'dist-site');
// Where the OGP API sample page is served (Workers Assets serves <name>.html at /<name>).
const OGP_SAMPLE_PATH = 'ogp';
const site = (process.env.SITE_URL || 'https://mono-kit.taka1156.site/').replace(/\/?$/, '/');
const require = createRequire(import.meta.url);
const dir = (pkg) => dirname(require.resolve(`${pkg}/package.json`));

execFileSync('pnpm', ['--filter', 'mono-kit', '--filter', '@mono-kit/catalog', 'run', 'build'], {
  stdio: 'inherit',
  env: { ...process.env, SITE_URL: site },
});

rmSync(out, { recursive: true, force: true });
cpSync(join(dir('@mono-kit/catalog'), 'dist'), out, { recursive: true });
cpSync(join(dir('mono-kit'), 'dist'), join(out, 'cp'), { recursive: true });
writeFileSync(join(out, '_headers'), headersFile);
// The sample page: Vite bundles pages/ogp.tsx (hono/jsx/dom and the components, as the catalog
// does) into a separate folder, then the page and its assets are copied next to the catalog.
const pageOut = join(root, 'dist-pages');
await build({
  configFile: false,
  root: join(root, 'pages'),
  base: '/',
  publicDir: false,
  logLevel: 'warn',
  build: {
    outDir: pageOut,
    emptyOutDir: true,
    assetsDir: `assets/${OGP_SAMPLE_PATH}`,
    // Same browsers as the catalog (the tokens rely on light-dark()).
    cssTarget: ['chrome123', 'edge123', 'firefox120', 'safari17.5'],
    rollupOptions: { input: join(root, 'pages/ogp.html') },
  },
});
cpSync(join(pageOut, 'assets'), join(out, 'assets'), { recursive: true });
cpSync(join(pageOut, 'ogp.html'), join(out, `${OGP_SAMPLE_PATH}.html`));
rmSync(pageOut, { recursive: true, force: true });
console.log(`build-site: dist-site/ (catalog) + dist-site/cp/ (distribution) + /${OGP_SAMPLE_PATH} (OGP sample) for ${site}`);
