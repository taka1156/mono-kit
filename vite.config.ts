import { defineConfig } from "vite-plus";

export default defineConfig({
  staged: {
    "*": "vp check --fix",
    // The same files as the lint:css script.
    "apps/frontend/src/**/*.{css,html}": "stylelint",
    "packages/mono-kit/src/components/**/*.ts": "stylelint",
  },
  test: {
    // The visual tests (*.spec.ts) run in Playwright.
    include: ["apps/backend/tests/**/*.test.mjs"],
  },
  fmt: {
    // tokens.css is parsed and shown as written (scripts/kit, token-list.tsx).
    ignorePatterns: ["**/*.md", "packages/mono-kit/src/tokens.css"],
    // Whitespace in html`` templates is significant; css`` and html`` stay as written.
    embeddedLanguageFormatting: "off",
    printWidth: 80,
    sortImports: { newlinesBetween: false },
  },
  lint: {
    // Setting plugins replaces the default list, so the defaults (the first four) are named too.
    plugins: ["eslint", "typescript", "unicorn", "oxc", "jsx-a11y", "vitest"],
    rules: {
      "vite-plus/prefer-vite-plus-imports": "error",
      "vite-plus/vitest-matcher-types": "error",
      // Vitest takes a message as the second argument.
      "vitest/valid-expect": ["warn", { maxArgs: 2 }],
    },
    // hono/jsx uses the HTML attribute name.
    settings: { "jsx-a11y": { attributes: { for: ["for"] } } },
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    options: { typeAware: true, typeCheck: true, denyWarnings: true },
    overrides: [
      {
        // Lit calls the handlers in its templates (@click=${this.onClick}) with the component as `this`.
        files: ["packages/mono-kit/src/components/**"],
        rules: { "typescript/unbound-method": "off" },
      },
      {
        // The samples' links go nowhere, and a native checkbox gives role="switch" its state.
        files: ["apps/frontend/src/app/stories.tsx"],
        rules: {
          "jsx-a11y/anchor-is-valid": "off",
          "jsx-a11y/role-has-required-aria-props": "off",
        },
      },
    ],
  },
});
