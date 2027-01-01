import cloudflare from "@cloudflare/oxlint-config/vite-plus";
import { defineConfig } from "vite-plus";
import { playwright } from "vite-plus/test/browser-playwright";

export default defineConfig({
  staged: {
    "*": "vp check --fix",
    // The same files as the lint:css script.
    "apps/frontend/src/**/*.{css,html}": "stylelint",
    "packages/mono-kit/src/components/**/*.ts": "stylelint",
  },
  test: {
    // The visual tests (*.spec.ts) run in Playwright.
    projects: [
      {
        test: {
          name: "backend",
          include: ["apps/backend/tests/**/*.test.mjs"],
        },
      },
      {
        test: {
          name: "mono-kit",
          include: ["packages/mono-kit/tests/**/*.test.ts"],
          exclude: ["**/node_modules/**", "packages/mono-kit/tests/browser/**"],
          environment: "happy-dom",
        },
        resolve: { conditions: ["browser"] },
      },
      {
        test: {
          name: "mono-kit-browser",
          include: ["packages/mono-kit/tests/browser/**/*.test.ts"],
          browser: {
            enabled: true,
            provider: playwright(),
            headless: true,
            instances: [{ browser: "chromium" }],
          },
        },
      },
    ],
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
    // Cloudflare preset: strict JS / TS / React rules (unrelated to Workers).
    extends: [cloudflare],
    env: cloudflare.env,
    ignorePatterns: cloudflare.ignorePatterns,
    // The preset turns the correctness category off, so it is turned back on.
    categories: { correctness: "error" },
    // The preset has almost no jsx-a11y or vitest rules.
    plugins: ["jsx-a11y", "vitest"],
    options: { typeAware: true, typeCheck: true, denyWarnings: true },
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    // hono/jsx uses the HTML attribute name.
    settings: { "jsx-a11y": { attributes: { for: ["for"] } } },
    rules: {
      // Mock types are checked by typeCheck.
      "vitest/require-mock-type-parameters": "off",
      // Vitest takes a message as the second argument.
      "vitest/valid-expect": ["error", { maxArgs: 2 }],
      "vite-plus/prefer-vite-plus-imports": "error",
      "vite-plus/vitest-matcher-types": "error",
    },
    overrides: [
      {
        // Workers Logs records only what goes through console, so the Worker may call console.error
        // (caught errors); console.log and the rest stay banned.
        files: ["packages/mono-kit/src/ogp/index.ts"],
        rules: { "no-console": ["error", { allow: ["error"] }] },
      },
      {
        // React rules on hono/jsx, which uses the HTML attribute names.
        files: ["**/*.tsx"],
        rules: {
          // React's controlled inputs; hono/jsx has none.
          "react/checked-requires-onchange-or-readonly": "off",
          "react/no-unknown-property": ["error", { ignore: ["class", "for"] }],
        },
      },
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
