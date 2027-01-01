import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import type { Page } from "@playwright/test";

const dir = dirname(
  createRequire(import.meta.url).resolve(
    "@fontsource/noto-sans-jp/package.json",
  ),
);
// mk-textarea does not set a font family, so the browser would use the monospace font of the OS.
const textarea = 'textarea { font-family: "Noto Sans JP"; }';
const headers = { "access-control-allow-origin": "*" };

/**
 * Answers the page's Google Fonts requests with the pinned Noto Sans JP package, so screenshots
 * depend on neither the fonts of the OS nor the network. JetBrains Mono is not served: `--mono`
 * falls back to Noto Sans JP.
 */
export async function pinFonts(page: Page) {
  await page.route("https://fonts.googleapis.com/**", async (route) => {
    // The weights the site asks Google Fonts for (see src/catalog.html).
    const css = await Promise.all(
      [400, 500, 700].map((w) => readFile(join(dir, `${w}.css`), "utf8")),
    );
    await route.fulfill({
      headers,
      contentType: "text/css",
      body: [...css, textarea]
        .join("\n")
        .replaceAll("./files/", "https://fonts.gstatic.com/"),
    });
  });
  await page.route("https://fonts.gstatic.com/**", (route) =>
    route.fulfill({
      headers,
      contentType: "font/woff2",
      path: join(dir, "files", new URL(route.request().url()).pathname),
    }),
  );
}
