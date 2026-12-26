import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";

// Renders every example of the distribution docs (each component's minimal example and the
// screen patterns) with the built distribution (components.js and tokens.css, served at /cp/), and
// checks that it uses only existing tags, attributes, values and slots and logs no errors. No
// screenshots. The distribution is packages/mono-kit/dist/ (the webServer command builds it).

type Api = {
  tag: string;
  attributes: Array<{ name: string; values?: Array<string> }>;
  slots: Array<string>;
};
type Data = {
  baseUrl: string;
  install: { html: string };
  components: Array<{ tag: string; example: string; api: Array<Api> }>;
  patterns: Array<{ id: string; page: string }>;
};
const kit = join(
  dirname(createRequire(import.meta.url).resolve("mono-kit/package.json")),
  "dist",
);
const data: Data = JSON.parse(readFileSync(join(kit, "data.json"), "utf8"));
const apis = Object.fromEntries(
  data.components.flatMap((c) => c.api).map((a) => [a.tag, a]),
);
const origin = new URL(data.baseUrl).origin;

const componentPage = (example: string) =>
  `<!DOCTYPE html><html lang="ja" data-accent="cyan"><head><meta charset="UTF-8">${data.install.html}</head><body>${example}</body></html>`;

async function render(page: Page, html: string): Promise<Array<string>> {
  const errors: Array<string> = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  // Anything outside the site (sample images, web fonts) gets an empty answer.
  await page.route("**/*", (route) => route.fulfill({ status: 204 }));
  await page.route(`${origin}/**`, (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === "/example.html") {
      return route.fulfill({ contentType: "text/html", body: html });
    }
    if (path.startsWith("/cp/")) {
      return route.fulfill({ path: join(kit, path.slice("/cp/".length)) });
    }
    return route.fulfill({ status: 404 });
  });
  await page.goto(`${origin}/example.html`);
  await page.waitForFunction(() => !!customElements.get("mk-button"));
  await page.waitForTimeout(600);
  return errors;
}

// Problems in the page: undefined or not upgraded mk-* elements, unknown attributes or values,
// and slot names the parent mk-* element does not have. <template> contents are checked too.
function problems(page: Page): Promise<Array<string>> {
  return page.evaluate((apis: Record<string, Api>) => {
    const out: Array<string> = [];
    const global =
      /^(id|class|style|slot|hidden|title|lang|dir|tabindex|role|inert|part|aria-[a-z-]+|data-[a-z0-9-]*)$/;
    const roots: Array<ParentNode> = [
      document,
      ...[...document.querySelectorAll("template")].map((t) => t.content),
    ];
    for (const root of roots) {
      for (const el of root.querySelectorAll("*")) {
        const tag = el.localName;
        const parent = el.parentElement?.localName;
        const slot = el.getAttribute("slot");
        if (
          slot !== null &&
          parent?.startsWith("mk-") &&
          !apis[parent]?.slots.includes(slot)
        ) {
          out.push(`${parent} に slot="${slot}" はない`);
        }
        if (!tag.startsWith("mk-")) {
          continue;
        }
        const api = apis[tag];
        if (!api) {
          out.push(`${tag} は存在しない`);
          continue;
        }
        if (root === document && (!customElements.get(tag) || !el.shadowRoot)) {
          out.push(`${tag} が登録されていない`);
        }
        for (const { name, value } of el.attributes) {
          if (global.test(name)) {
            continue;
          }
          const def = api.attributes.find((a) => a.name === name);
          if (!def) {
            out.push(`${tag} に ${name} 属性はない`);
          } else if (
            def.values &&
            value !== "" &&
            !def.values.includes(value)
          ) {
            out.push(`${tag} の ${name}="${value}" はない`);
          }
        }
      }
    }
    if (
      !getComputedStyle(document.documentElement)
        .getPropertyValue("--accent")
        .trim()
    ) {
      out.push("--accent が決まっていない");
    }
    return out;
  }, apis);
}

for (const c of data.components) {
  test(`kit example ${c.tag}`, async ({ page }) => {
    const errors = await render(page, componentPage(c.example));
    expect(await problems(page)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

for (const p of data.patterns) {
  test(`kit pattern ${p.id}`, async ({ page }) => {
    const errors = await render(page, p.page);
    expect(await problems(page)).toEqual([]);
    expect(errors).toEqual([]);
  });
}
