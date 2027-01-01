import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const root = join(import.meta.dirname, "..");
const distDir = join(root, "dist");
const typesDir = join(root, "dist-types");

const destinationIndex = process.argv.indexOf("--pack-destination");
const destination = process.argv[destinationIndex + 1];

if (destinationIndex === -1 || !destination) {
  throw new Error(
    "usage: node scripts/check-package.mjs --pack-destination <dir>",
  );
}

const artifactDir = resolve(destination);

if (!existsSync(distDir) || !existsSync(typesDir)) {
  throw new Error("dist/ or dist-types/ is missing; run build first");
}

if (!existsSync(artifactDir)) {
  throw new Error(`pack destination is missing: ${artifactDir}`);
}

const tarballs = readdirSync(artifactDir).filter((name) =>
  name.endsWith(".tgz"),
);

if (tarballs.length !== 1) {
  throw new Error(
    `expected exactly one tarball in ${artifactDir}, found ${tarballs.length}`,
  );
}

const componentNames = readdirSync(join(root, "src/components"), {
  withFileTypes: true,
})
  .filter((entry) => entry.isDirectory() && entry.name.startsWith("mk-"))
  .map((entry) => entry.name)
  .sort();

const generatedNames = (dir, suffix) =>
  readdirSync(dir)
    .filter((name) => name.startsWith("mk-") && name.endsWith(suffix))
    .map((name) => name.slice(0, -suffix.length))
    .sort();

const errors = [];

const checkSame = (label, actual) => {
  const missing = componentNames.filter((name) => !actual.includes(name));
  const extra = actual.filter((name) => !componentNames.includes(name));

  if (missing.length) {
    errors.push(`${label} missing: ${missing.join(", ")}`);
  }
  if (extra.length) {
    errors.push(`${label} extra: ${extra.join(", ")}`);
  }
};

checkSame("dist/mk-*.js", generatedNames(distDir, ".js"));
checkSame("dist-types/mk-*.d.ts", generatedNames(typesDir, ".d.ts"));
checkSame("dist/react/mk-*.js", generatedNames(join(distDir, "react"), ".js"));
checkSame(
  "dist/react/server/mk-*.js",
  generatedNames(join(distDir, "react/server"), ".js"),
);
checkSame(
  "dist-types/react/mk-*.d.ts",
  generatedNames(join(typesDir, "react"), ".d.ts"),
);
checkSame("dist/hono/mk-*.js", generatedNames(join(distDir, "hono"), ".js"));
checkSame(
  "dist/hono/server/mk-*.js",
  generatedNames(join(distDir, "hono/server"), ".js"),
);
checkSame(
  "dist-types/hono/mk-*.d.ts",
  generatedNames(join(typesDir, "hono"), ".d.ts"),
);

// dist/oxlint.js is loaded as it is by oxlint and ESLint: one file without imports, whose default
// export is the plugin object.
const oxlintPath = join(distDir, "oxlint.js");
if (existsSync(oxlintPath)) {
  if (
    /\bimport\s*[\s("'{*]|\brequire\(/.test(readFileSync(oxlintPath, "utf8"))
  ) {
    errors.push("dist/oxlint.js imports a module");
  }
  const { default: plugin } = await import(pathToFileURL(oxlintPath).href);
  if (
    plugin?.meta?.name !== "mono-kit" ||
    typeof plugin.rules?.["valid-usage"]?.create !== "function"
  ) {
    errors.push("dist/oxlint.js does not export the mono-kit plugin");
  }
} else {
  errors.push("dist/oxlint.js missing");
}

// dist/ogp.js (mono-kit/ogp) runs on servers: one file without imports (cheerio bundled), whose
// createOgpHandler makes the OGP API handler.
const ogpPath = join(distDir, "ogp.js");
if (existsSync(ogpPath)) {
  if (/\bimport\s*[\s("'{*]|\brequire\(/.test(readFileSync(ogpPath, "utf8"))) {
    errors.push("dist/ogp.js imports a module");
  }
  const { createOgpHandler } = await import(pathToFileURL(ogpPath).href);
  if (typeof createOgpHandler !== "function") {
    errors.push("dist/ogp.js does not export createOgpHandler");
  }
} else {
  errors.push("dist/ogp.js missing");
}

const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const expectedExports = {
  "./mk-*": { types: "./dist-types/mk-*.d.ts", default: "./dist/mk-*.js" },
  "./react": {
    types: "./dist-types/react/index.d.ts",
    browser: "./dist/react/index.js",
    default: "./dist/react/server/index.js",
  },
  "./react/mk-*": {
    types: "./dist-types/react/mk-*.d.ts",
    browser: "./dist/react/mk-*.js",
    default: "./dist/react/server/mk-*.js",
  },
  "./hono": {
    types: "./dist-types/hono/index.d.ts",
    browser: "./dist/hono/index.js",
    default: "./dist/hono/server/index.js",
  },
  "./hono/mk-*": {
    types: "./dist-types/hono/mk-*.d.ts",
    browser: "./dist/hono/mk-*.js",
    default: "./dist/hono/server/mk-*.js",
  },
  "./ogp": { types: "./dist-types/ogp.d.ts", default: "./dist/ogp.js" },
  "./oxlint": "./dist/oxlint.js",
};

for (const [key, expected] of Object.entries(expectedExports)) {
  const actual = pkg.publishConfig?.exports?.[key];
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    errors.push(
      `publishConfig.exports["${key}"] mismatch: ${JSON.stringify(actual)}`,
    );
  }
}

if (errors.length) {
  throw new Error(
    `package check failed:\n${errors.map((error) => `  - ${error}`).join("\n")}`,
  );
}

execFileSync(
  "vp",
  ["exec", "publint", "--strict", join(artifactDir, tarballs[0])],
  { cwd: root, stdio: "inherit" },
);

process.stdout.write(`package check OK: ${tarballs[0]}\n`);
