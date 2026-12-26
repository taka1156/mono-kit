// pnpm build (in packages/mono-kit): builds the distribution into dist/ (not in Git), which the
// site serves at /cp/ (apps/backend copies it there): components.js, tokens.css, catalog.md,
// examples.md, custom-elements.json, data.json (the docs data).
// The docs are generated from the component code and src/catalog/; the build fails when they
// disagree (see scripts/kit/kit.ts). SITE_URL sets the public site (default below); the docs
// point at ${SITE_URL}cp/.
import {
  cpSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "vite";
import { checkFiles } from "./kit/check.ts";
import { kitFiles } from "./kit/docs.ts";
import { buildKit } from "./kit/kit.ts";

const root = join(import.meta.dirname, "..");
const cp = join(root, "dist");
const site = (
  process.env.SITE_URL || "https://mono-kit.taka1156.site/"
).replace(/\/?$/, "/");
const baseUrl = `${site}cp`;
const cssTarget = ["chrome123", "edge123", "firefox120", "safari17.5"];

rmSync(cp, { recursive: true, force: true });

// components.js: every component (Lit included) in one ES module.
await build({
  configFile: false,
  root,
  publicDir: false,
  logLevel: "warn",
  build: {
    outDir: cp,
    emptyOutDir: false,
    cssTarget,
    lib: {
      entry: join(root, "src/components/index.ts"),
      formats: ["es"],
      fileName: () => "components.js",
    },
  },
});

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
errors.push(...checkFiles(data, files));
for (const g of gaps) {
  console.warn(`注意 ${g.tag}: ${g.message}`);
}
if (errors.length) {
  console.error(
    `build:kit failed:\n${errors.map((e) => `  - ${e}`).join("\n")}`,
  );
  process.exit(1);
}
for (const [path, text] of Object.entries(files)) {
  mkdirSync(dirname(join(cp, path)), { recursive: true });
  writeFileSync(join(cp, path), text);
}
console.log(
  `build:kit: dist/ (${Object.keys(files).length + 2} files, ${data.components.length} components, ${data.patterns.length} patterns)`,
);
