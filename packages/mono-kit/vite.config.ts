import { readdirSync, existsSync } from "node:fs";
import { defineConfig } from "vite-plus";
import type { PackUserConfig } from "vite-plus/pack";

const componentsDir = new URL("./src/components/", import.meta.url);

const componentEntries = Object.fromEntries(
  readdirSync(componentsDir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name.startsWith("mk-"))
    .map((entry) => entry.name)
    .filter((name) =>
      existsSync(new URL(`../entries/${name}.ts`, componentsDir)),
    )
    .sort()
    .map((name) => [name, `src/entries/${name}.ts`]),
);

const wrapperEntries = Object.fromEntries(
  ["react/", "react/server/", "hono/", "hono/server/"].flatMap((dir) =>
    readdirSync(new URL(`../${dir}`, componentsDir))
      .filter((name) => name.endsWith(".ts") && !name.startsWith("_"))
      .map((name) => {
        const entry = `${dir}${name.slice(0, -3)}`;
        return [entry, `src/${entry}.ts`];
      }),
  ),
);

const base = {
  entry: {
    components: "src/components/index.ts",
    ...componentEntries,
    ...wrapperEntries,
    ogp: "src/ogp/index.ts",
  },
  platform: "browser" as const,
  fixedExtension: false,
  deps: { alwaysBundle: [/^@?lit([-/]|$)/], onlyBundle: false as const },
  outputOptions: {
    chunkFileNames: "chunks/[name]-[hash].js",
    codeSplitting: {
      groups: [
        {
          name: "shared",
          test: /src[\\/]components[\\/]_shared[\\/]/,
        },
      ],
    },
  },
} satisfies PackUserConfig;

export default defineConfig({
  pack: [
    {
      ...base,
      entry: { ...base.entry, oxlint: "src/oxlint/_plugin.ts" },
      outDir: "dist",
      minify: true,
    },
    {
      ...base,
      outDir: "dist-types",
      dts: { dtsOnly: true },
      outputOptions: { chunkFileNames: "chunks/[name]-[hash].js" },
    },
  ],
});
