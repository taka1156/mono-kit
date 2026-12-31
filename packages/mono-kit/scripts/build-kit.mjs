// pnpm build (in packages/mono-kit): builds the distribution into dist/ (not in Git), which the
// site serves at /cp/ (apps/backend copies it there): components.js, mk-*.js, chunks/, tokens.css,
// catalog.md, examples.md, custom-elements.json, data.json (the docs data). The type declarations
// go to dist-types/ (not in Git, not served): components.d.ts, mk-*.d.ts and chunks/ from vp pack,
// and hono.d.ts; the release package holds dist/ and dist-types/.
// The docs are generated from the component code and src/catalog/; the build fails when they
// disagree (see scripts/kit/kit.ts). SITE_URL sets the public site (default below); the docs
// point at ${SITE_URL}cp/.
import { execFileSync } from "node:child_process";
import {
  cpSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative } from "node:path";
import { checkFiles } from "./kit/check.ts";
import { kitFiles } from "./kit/docs.ts";
import { buildKit } from "./kit/kit.ts";
import { typeFiles } from "./kit/types.ts";

const root = join(import.meta.dirname, "..");
const cp = join(root, "dist");
const typesDir = join(root, "dist-types");
const site = (
  process.env.SITE_URL || "https://mono-kit.taka1156.site/"
).replace(/\/?$/, "/");
const baseUrl = `${site}cp`;

rmSync(cp, { recursive: true, force: true });
rmSync(typesDir, { recursive: true, force: true });

// components.js (registers every component), mk-*.js (one component each, from src/entries/), the
// chunks they share in chunks/ (Lit and _shared included, once), and their .d.ts in dist-types/,
// built by vp pack (vite.config.ts).
execFileSync("vp", ["pack"], { cwd: root, stdio: "inherit" });

const tokensCss = readFileSync(join(root, "src/tokens.css"), "utf8");
cpSync(join(root, "src/tokens.css"), join(cp, "tokens.css"));

const sources = {};
const walk = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) {
      walk(p);
    } else if (p.endsWith(".ts")) {
      sources[relative(root, p)] = readFileSync(p, "utf8");
    }
  }
};
walk(join(root, "src/components"));

const { data, gaps, errors } = buildKit(sources, tokensCss, baseUrl);
const files = kitFiles(data);
const types = typeFiles(data);
errors.push(...checkFiles(data, { ...files, ...types }));
for (const g of gaps) {
  process.stderr.write(`注意 ${g.tag}: ${g.message}\n`);
}
if (errors.length) {
  process.stderr.write(
    `build:kit failed:\n${errors.map((e) => `  - ${e}`).join("\n")}\n`,
  );
  process.exit(1);
}
const write = (dir, out) => {
  for (const [path, text] of Object.entries(out)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), text);
  }
};
write(cp, files);
write(typesDir, types);
process.stdout.write(
  `build:kit: dist/ (${Object.keys(files).length + 2} files) + dist-types/ (${Object.keys(types).length + 1} files, ${data.components.length} components, ${data.patterns.length} patterns)\n`,
);
