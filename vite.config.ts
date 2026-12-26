import { defineConfig } from "vite-plus";

export default defineConfig({
  staged: {
    "*": "vp check --fix",
  },
  fmt: {
    // tokens.css is parsed and shown as written (scripts/kit, token-list.tsx).
    ignorePatterns: ["**/*.md", "packages/mono-kit/src/tokens.css"],
    // Whitespace in html`` templates is significant; css`` and html`` stay as written.
    embeddedLanguageFormatting: "off",
  },
  lint: {
    rules: {
      "vite-plus/prefer-vite-plus-imports": "error",
      "vite-plus/vitest-matcher-types": "error",
    },
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    options: { typeAware: true, typeCheck: true },
    overrides: [
      {
        // Lit calls the handlers in its templates (@click=${this.onClick}) with the component as `this`.
        files: ["packages/mono-kit/src/components/**"],
        rules: { "typescript/unbound-method": "off" },
      },
    ],
  },
});
