import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { basename, dirname, join } from "node:path";
import type { Page } from "@playwright/test";

const require = createRequire(import.meta.url);
// The families and weights the site asks Google Fonts for (see src/catalog.html).
const fonts = [
  { name: "noto-sans-jp", weights: [400, 500, 700] },
  { name: "m-plus-1-code", weights: [500, 700] },
].map((f) => ({
  ...f,
  dir: dirname(require.resolve(`@fontsource/${f.name}/package.json`)),
}));
// mk-textarea does not set a font family, so the browser would use the monospace font of the OS.
const textarea = 'textarea { font-family: "Noto Sans JP"; }';
const headers = { "access-control-allow-origin": "*" };

/**
 * Answers the page's Google Fonts requests with the pinned Fontsource packages, so screenshots
 * depend on neither the fonts of the OS nor the network.
 */
export async function pinFonts(page: Page) {
  await page.route("https://fonts.googleapis.com/**", async (route) => {
    const css = await Promise.all(
      fonts.flatMap(({ name, weights, dir }) =>
        weights.map(async (w) =>
          (await readFile(join(dir, `${w}.css`), "utf8")).replaceAll(
            "./files/",
            `https://fonts.gstatic.com/${name}/`,
          ),
        ),
      ),
    );
    await route.fulfill({
      headers,
      contentType: "text/css",
      body: [...css, textarea].join("\n"),
    });
  });
  for (const { name, dir } of fonts) {
    await page.route(`https://fonts.gstatic.com/${name}/*`, (route) =>
      route.fulfill({
        headers,
        contentType: "font/woff2",
        path: join(dir, "files", basename(route.request().url())),
      }),
    );
  }
}
