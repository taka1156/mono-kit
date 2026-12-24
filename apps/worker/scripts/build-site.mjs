// pnpm build (in apps/worker, or at the repository root): builds the site for Workers Assets
// into dist-site/ (not in Git).
//   dist-site/           the catalog (apps/catalog, built with SITE_URL for its OGP tags)
//   dist-site/cp/        the distribution (packages/mono-kit/dist/)
//   dist-site/_headers   CORS and no-cache on /cp/*
// Order: the distribution and the catalog are built first (they do not depend on each other),
// then copied here. SITE_URL sets the public site (default below) for both.
import { execFileSync } from 'node:child_process';
import { cpSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { headersFile } from 'mono-kit/kit/docs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'dist-site');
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
console.log(`build-site: dist-site/ (catalog) + dist-site/cp/ (distribution) for ${site}`);
