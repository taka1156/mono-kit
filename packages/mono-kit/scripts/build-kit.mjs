// pnpm build (in packages/mono-kit): builds the distribution into dist/ (not in Git), which the
// site serves at /cp/ (apps/backend copies it there): components.js, mk-*.js, react/, chunks/,
// tokens.css, catalog.md, examples.md, custom-elements.json, data.json (the docs data). The type
// declarations go to dist-types/ (not in Git, not served): components.d.ts, mk-*.d.ts, react/ and
// chunks/ from vp pack, and hono.d.ts; the release package holds dist/ and dist-types/. It also
// checks src/react/ (the React wrappers, in Git; files starting with _ are written by hand)
// against the same data, and rewrites it with --write.
// The docs are generated from the component code and src/catalog/; the build fails when they
// disagree (see scripts/kit/kit.ts). SITE_URL sets the public site (default below); the docs
// point at ${SITE_URL}cp/.
import { execFileSync } from "node:child_process";
import {
  cpSync,
  existsSync,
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
import { reactFiles } from "./kit/react.ts";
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

const tokensCss = readFileSync(join(root, "src/tokens.css"), "utf8");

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

const write = (dir, out) => {
  for (const [path, text] of Object.entries(out)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), text);
  }
};

// src/react/ holds the React wrappers generated from the same data, in Git. With --write the
// build writes them; without it the build fails when they differ from what the data gives.
// Files starting with _ are written by hand.
const reactDir = join(root, "src/react");
const react = reactFiles(data);
const reactNow = existsSync(reactDir)
  ? readdirSync(reactDir, { recursive: true, withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith("_"))
      .map((e) => relative(reactDir, join(e.parentPath, e.name)))
  : [];
if (process.argv.includes("--write")) {
  for (const name of reactNow.filter((n) => !(n in react))) {
    rmSync(join(reactDir, name));
  }
  write(reactDir, react);
} else {
  for (const name of Object.keys(react)) {
    if (
      !reactNow.includes(name) ||
      readFileSync(join(reactDir, name), "utf8") !== react[name]
    ) {
      errors.push(
        `src/react/${name} が抽出データと合わない（--write で書き直す）`,
      );
    }
  }
  for (const name of reactNow.filter((n) => !(n in react))) {
    errors.push(
      `src/react/${name} は抽出データから作られない（--write で消す）`,
    );
  }
}
for (const g of gaps) {
  process.stderr.write(`注意 ${g.tag}: ${g.message}\n`);
}
if (errors.length) {
  process.stderr.write(
    `build:kit failed:\n${errors.map((e) => `  - ${e}`).join("\n")}\n`,
  );
  process.exit(1);
}
// components.js (registers every component), mk-*.js (one component each, from src/entries/),
// react/ and react/server/ (the React wrappers, from src/react/), the chunks they share in chunks/
// (Lit, @lit/react and _shared included, once; React itself stays outside), and their .d.ts in
// dist-types/, built by vp pack (vite.config.ts).
execFileSync("vp", ["pack"], { cwd: root, stdio: "inherit" });
cpSync(join(root, "src/tokens.css"), join(cp, "tokens.css"));

write(cp, files);
write(typesDir, types);
process.stdout.write(
  `build:kit: dist/ (${Object.keys(files).length + 2} files) + dist-types/ (${Object.keys(types).length + 1} files, ${data.components.length} components, ${data.patterns.length} patterns)\n`,
);
