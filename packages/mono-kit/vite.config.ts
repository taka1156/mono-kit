import { defineConfig } from "vite-plus";

export default defineConfig({
  pack: {
    entry: { components: "src/components/index.ts" },
    platform: "browser",
    fixedExtension: false,
    minify: true,
    deps: { alwaysBundle: [/^@?lit([-/]|$)/], onlyBundle: false },
  },
});
