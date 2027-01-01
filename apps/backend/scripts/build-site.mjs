// pnpm build (in apps/backend, or at the repository root): builds the site for Workers Assets
// into dist-site/ (not in Git).
//   dist-site/           the pages of apps/frontend (the top page at /, catalog.html at /catalog, ogp.html at /ogp),
//                        built with SITE_URL for the OGP tags
//   dist-site/cp/        the distribution (packages/mono-kit/dist/) without the React and Hono
//                        wrappers (react/, hono/ and the chunks only they import), the oxlint
//                        plugin (oxlint.js) and the OGP API (ogp.js)
//   dist-site/_headers   CORS and no-cache on /cp/*
// Order: the distribution and the catalog are built first (they do not depend on each other),
// then copied here. SITE_URL sets the public site (default below) for both.
import { execFileSync } from "node:child_process";
import {
  cpSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, relative } from "node:path";
import { headersFile } from "mono-kit/kit/docs";

const root = join(import.meta.dirname, "..");
const out = join(root, "dist-site");
const site = (
  process.env.SITE_URL || "https://mono-kit.taka1156.site/"
).replace(/\/?$/, "/");
const require = createRequire(import.meta.url);
const dir = (pkg) => dirname(require.resolve(`${pkg}/package.json`));

execFileSync(
  "vp",
  ["run", "--filter", "mono-kit", "--filter", "@mono-kit/frontend", "build"],
  {
    stdio: "inherit",
    env: { ...process.env, SITE_URL: site },
  },
);

rmSync(out, { recursive: true, force: true });
cpSync(join(dir("@mono-kit/frontend"), "dist"), out, { recursive: true });
// /cp/ serves the web components only. Every file outside react/, hono/ and chunks/ goes but
// oxlint.js and ogp.js, and of the chunks, those the web component modules import (directly or through other
// chunks).
const kitDist = join(dir("mono-kit"), "dist");
const kitFiles = readdirSync(kitDist, { recursive: true, withFileTypes: true })
  .filter((e) => e.isFile())
  .map((e) => relative(kitDist, join(e.parentPath, e.name)));
const served = new Set(
  kitFiles.filter(
    (f) =>
      !f.startsWith("react/") &&
      !f.startsWith("hono/") &&
      !f.startsWith("chunks/") &&
      f !== "oxlint.js" &&
      f !== "ogp.js",
  ),
);
const pending = [...served].filter((f) => f.endsWith(".js"));
while (pending.length) {
  const file = pending.pop();
  const text = readFileSync(join(kitDist, file), "utf8");
  for (const m of text.matchAll(
    /(?:from|import)\s*["'](\.{1,2}\/[^"']+)["']/g,
  )) {
    const target = relative(kitDist, join(kitDist, dirname(file), m[1]));
    if (!served.has(target)) {
      served.add(target);
      pending.push(target);
    }
  }
}
for (const file of served) {
  cpSync(join(kitDist, file), join(out, "cp", file));
}
writeFileSync(join(out, "_headers"), headersFile);
process.stdout.write(
  `build-site: dist-site/ (top page, /catalog, /ogp) + dist-site/cp/ (distribution) for ${site}\n`,
);
