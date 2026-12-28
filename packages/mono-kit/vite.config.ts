import { defineConfig } from "vite-plus";

const base = {
  entry: { components: "src/components/index.ts" },
  platform: "browser" as const,
  fixedExtension: false,
  deps: { alwaysBundle: [/^@?lit([-/]|$)/], onlyBundle: false as const },
};

export default defineConfig({
  pack: [
    { ...base, outDir: "dist", minify: true },
    { ...base, outDir: "dist-types", dts: { dtsOnly: true } },
  ],
});
