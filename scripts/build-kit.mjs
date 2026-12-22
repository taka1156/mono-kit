// npm run build:kit: builds the site for Workers Assets into dist-site/ (not in Git).
//   dist-site/           the catalog (same as npm run build)
//   dist-site/cp/        the distribution: components.js, tokens.css, SKILL.md, catalog.md,
//                        examples.md, custom-elements.json, references/, mcp/ (data for the MCP tools)
//   dist-site/_headers   CORS and no-cache on /cp/*
// The docs are generated from the component code and src/catalog/; the build fails when they
// disagree (see scripts/kit/kit.ts). SITE_URL sets the public site (default below).
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { checkFiles, checkTools } from './kit/check.ts';
import { headersFile, kitFiles } from './kit/docs.ts';
import { buildKit } from './kit/kit.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'dist-site');
const cp = join(out, 'cp');
const site = (process.env.SITE_URL || 'https://mono-kit.taka1156.site/').replace(/\/?$/, '/');
process.env.SITE_URL = site;
const baseUrl = `${site}cp`;
const cssTarget = ['chrome123', 'edge123', 'firefox120', 'safari17.5'];

rmSync(out, { recursive: true, force: true });

// The catalog, as npm run build makes it, at the top.
await build({ root: join(root, 'src'), configFile: join(root, 'vite.config.ts'), logLevel: 'warn', build: { outDir: out, emptyOutDir: false } });

// components.js: every component (Lit included) in one ES module.
await build({
  configFile: false,
  root,
  publicDir: false,
  logLevel: 'warn',
  build: {
    outDir: cp,
    emptyOutDir: false,
    cssTarget,
    lib: { entry: join(root, 'src/components/index.ts'), formats: ['es'], fileName: () => 'components.js' },
  },
});

const tokensCss = readFileSync(join(root, 'src/tokens.css'), 'utf8');
cpSync(join(root, 'src/tokens.css'), join(cp, 'tokens.css'));

const sources = {};
const walk = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (p.endsWith('.ts')) sources[relative(root, p)] = readFileSync(p, 'utf8');
  }
};
walk(join(root, 'src/components'));

const { data, gaps, errors } = buildKit(sources, tokensCss, baseUrl);
const files = kitFiles(data);
errors.push(...checkFiles(data, files), ...checkTools(data));
for (const g of gaps) console.warn(`注意 ${g.tag}: ${g.message}`);
if (errors.length) {
  console.error(`build:kit failed:\n${errors.map((e) => `  - ${e}`).join('\n')}`);
  process.exit(1);
}
for (const [path, text] of Object.entries(files)) {
  mkdirSync(dirname(join(cp, path)), { recursive: true });
  writeFileSync(join(cp, path), text);
}
writeFileSync(join(out, '_headers'), headersFile);
console.log(`build:kit: dist-site/ (catalog) + dist-site/cp/ (${Object.keys(files).length + 2} files, ${data.components.length} components, ${data.patterns.length} patterns)`);
