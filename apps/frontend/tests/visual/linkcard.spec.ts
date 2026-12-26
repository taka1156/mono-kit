import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";

// mk-link-card layout="auto": large (column, image on top) when card-type is
// summary_large_image or the image is at least 300px wide and landscape (width >= 1.2 x height),
// else small (row). The size comes from the img's width / height attributes when both are set,
// else from the loaded image. No image means small.

const svg = (w: number, h: number) =>
  `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'><rect width='${w}' height='${h}' fill='%23888'/></svg>`;

const direction = (page: Page, id: string) =>
  page
    .locator(`#${id}`)
    .evaluate(
      (el) =>
        getComputedStyle(el.shadowRoot!.querySelector('[part="card"]')!)
          .flexDirection,
    );

test.beforeEach(async ({ page }) => {
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) =>
    route.abort(),
  );
  await page.goto(
    "/catalog?component=button&theme=light&accent=cyan&isolate=1",
  );
  await page.waitForFunction(
    () => customElements.get("mk-link-card") !== undefined,
  );
});

const card = (id: string, img: string, attrs = "") =>
  `<mk-link-card id="${id}" href="#" layout="auto" ${attrs}>${img}Title<span slot="url">example.com</span></mk-link-card>`;

test('mk-link-card layout="auto" picks large or small from card-type and the image size', async ({
  page,
}) => {
  await page.evaluate(
    (html) => (document.body.innerHTML = html),
    [
      card("wide", `<img slot="image" src="${svg(1200, 630)}" alt="">`),
      card("square", `<img slot="image" src="${svg(400, 400)}" alt="">`),
      card("narrow", `<img slot="image" src="${svg(280, 140)}" alt="">`),
      card("flat", `<img slot="image" src="${svg(600, 550)}" alt="">`),
      card(
        "type",
        `<img slot="image" src="${svg(400, 400)}" alt="">`,
        'card-type="summary_large_image"',
      ),
      card("none", "", 'card-type="summary_large_image"'),
      card(
        "hint",
        `<img slot="image" src="${svg(400, 400)}" width="1200" height="630" alt="">`,
      ),
      card(
        "wrapped",
        `<picture slot="image"><img src="${svg(1200, 630)}" alt=""></picture>`,
      ),
    ].join(""),
  );
  await expect.poll(() => direction(page, "wide")).toBe("column");
  await expect.poll(() => direction(page, "wrapped")).toBe("column");
  await expect.poll(() => direction(page, "type")).toBe("column");
  await expect.poll(() => direction(page, "hint")).toBe("column");
  expect(await direction(page, "square")).toBe("row");
  expect(await direction(page, "narrow")).toBe("row");
  expect(await direction(page, "flat")).toBe("row");
  expect(await direction(page, "none")).toBe("row");
});

test('mk-link-card layout="auto" follows a replaced image and a changed card-type', async ({
  page,
}) => {
  await page.evaluate(
    (src) => {
      document.body.innerHTML = `<mk-link-card id="c" href="#" layout="auto"><img slot="image" src="${src}" alt="">Title</mk-link-card>`;
    },
    svg(400, 400),
  );
  await expect.poll(() => direction(page, "c")).toBe("row");
  await page.evaluate(
    (src) =>
      (document.querySelector("#c img") as HTMLImageElement).setAttribute(
        "src",
        src,
      ),
    svg(1200, 630),
  );
  await expect.poll(() => direction(page, "c")).toBe("column");
  await page.evaluate(
    (src) =>
      (document.querySelector("#c img") as HTMLImageElement).setAttribute(
        "src",
        src,
      ),
    svg(400, 400),
  );
  await expect.poll(() => direction(page, "c")).toBe("row");
  await page.evaluate(() =>
    document
      .querySelector("#c")!
      .setAttribute("card-type", "summary_large_image"),
  );
  await expect.poll(() => direction(page, "c")).toBe("column");
});

test("mk-link-card keeps the small card beside its thumbnail on a narrow screen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.evaluate(
    (src) => {
      document.body.innerHTML = `<mk-link-card id="auto" href="#" layout="auto"><img slot="image" src="${src}" alt="">Title</mk-link-card>
      <mk-link-card id="row" href="#"><span slot="image">OGP</span>Title</mk-link-card>`;
    },
    svg(400, 400),
  );
  await expect.poll(() => direction(page, "auto")).toBe("row");
  // A fixed row card still stacks below 600px, as before.
  expect(await direction(page, "row")).toBe("column");
});

test("mk-link-card leaves the image box out when the image slot is empty", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.evaluate(() => {
    document.body.innerHTML = `<mk-link-card id="c" href="#">Title<span slot="url">example.com</span></mk-link-card>`;
  });
  const imageShown = () =>
    page
      .locator("#c")
      .evaluate(
        (el) =>
          getComputedStyle(el.shadowRoot!.querySelector('[part="image"]')!)
            .display !== "none",
      );
  await expect.poll(imageShown).toBe(false);
  await page.evaluate(() =>
    document
      .querySelector("#c")!
      .insertAdjacentHTML("afterbegin", '<span slot="image">OGP</span>'),
  );
  await expect.poll(imageShown).toBe(true);
  await page.evaluate(() =>
    document.querySelector('#c [slot="image"]')!.remove(),
  );
  await expect.poll(imageShown).toBe(false);
});

test("mk-link-card puts a gap between cards that follow each other, and takes mk-prose spacing", async ({
  page,
}) => {
  await page.waitForFunction(
    () => customElements.get("mk-prose") !== undefined,
  );
  await page.evaluate(() => {
    const [a, b, c, d] = ["a", "b", "c", "d"].map(
      (id) => `<mk-link-card id="${id}" href="#">Title</mk-link-card>`,
    );
    document.body.innerHTML = `<div>${a}${b}</div><mk-prose><p id="p">Text</p>${c}${d}</mk-prose>`;
  });
  const gap = (upper: string, lower: string) =>
    page.evaluate(
      ([u, l]) =>
        document.getElementById(l)!.getBoundingClientRect().top -
        document.getElementById(u)!.getBoundingClientRect().bottom,
      [upper, lower],
    );
  const space = (name: string) =>
    page.evaluate(
      (n) =>
        Number.parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue(n),
        ),
      name,
    );
  expect(await gap("a", "b")).toBe(await space("--space-4"));
  expect(await gap("p", "c")).toBe(await space("--space-5"));
  expect(await gap("c", "d")).toBe(await space("--space-5"));
});

test("mk-link-card keeps the image square-cornered and filling its box inside mk-prose", async ({
  page,
}) => {
  await page.waitForFunction(
    () => customElements.get("mk-prose") !== undefined,
  );
  await page.evaluate(
    (src) => {
      document.body.innerHTML = `<mk-prose><mk-link-card id="v" href="#" layout="vert"><img slot="image" src="${src}" alt="">Title</mk-link-card>
      <mk-link-card id="r" href="#"><img slot="image" src="${src}" alt="">Title</mk-link-card></mk-prose>`;
    },
    svg(400, 400),
  );
  for (const id of ["v", "r"]) {
    const box = await page.locator(`#${id}`).evaluate((el) => {
      const img = el.querySelector("img")!.getBoundingClientRect();
      const frame = el
        .shadowRoot!.querySelector('[part="image"]')!
        .getBoundingClientRect();
      return {
        radius: getComputedStyle(el.querySelector("img")!).borderTopLeftRadius,
        w: img.width - frame.width,
        h: img.height - frame.height,
      };
    });
    // The small (row) card keeps 10px between the image and its box, as ogp-card does.
    const inset = id === "r" ? -20 : 0;
    expect(box).toEqual({ radius: "0px", w: inset, h: inset });
  }
});

test("mk-link-card with ogp-origin reads <origin>/api/ogp and fills itself", async ({
  page,
}) => {
  const asked: Array<string> = [];
  await page.route("https://img.example/wide.svg", (route) =>
    route.fulfill({
      contentType: "image/svg+xml",
      body: decodeURIComponent(
        svg(1200, 630).slice("data:image/svg+xml,".length),
      ),
    }),
  );
  await page.route("https://ogp.example/api/ogp?*", async (route) => {
    asked.push(route.request().url());
    await route.fulfill({
      json: {
        title: "Read title <b>not html</b>",
        description: "Read description",
        image: "https://img.example/wide.svg",
        url: "https://example.com/a",
        cardType: "summary_large_image",
        error: "",
      },
      headers: { "access-control-allow-origin": "*" },
    });
  });
  await page.evaluate(() => {
    document.body.innerHTML = ["a", "b"]
      .map(
        (id) =>
          `<mk-link-card id="${id}" href="https://example.com/a" layout="auto" ogp-origin="https://ogp.example">https://example.com/a</mk-link-card>`,
      )
      .join("");
  });
  await expect
    .poll(() =>
      page
        .locator("#a")
        .evaluate((el) => el.textContent?.includes("Read title")),
    )
    .toBe(true);
  await expect
    .poll(() =>
      page
        .locator("#b")
        .evaluate((el) => el.textContent?.includes("Read title")),
    )
    .toBe(true);
  // The same origin and URL are asked once for the page; the path comes from the card.
  expect(asked).toEqual([
    `https://ogp.example/api/ogp?url=${encodeURIComponent("https://example.com/a")}`,
  ]);
  const filled = await page.locator("#a").evaluate((el) => ({
    html: el.querySelector("b") === null,
    image: el.querySelector('img[slot="image"]')?.getAttribute("src"),
    description: el.querySelector('[slot="description"]')?.textContent,
    url: el.querySelector('[slot="url"]')?.textContent,
    cardType: el.getAttribute("card-type"),
    busy: el
      .shadowRoot!.querySelector('[part="card"]')!
      .hasAttribute("aria-busy"),
  }));
  expect(filled).toEqual({
    html: true,
    image: "https://img.example/wide.svg",
    description: "Read description",
    url: "example.com",
    cardType: "summary_large_image",
    busy: false,
  });
  await expect.poll(() => direction(page, "a")).toBe("column");
});

test("mk-link-card with ogp-origin shows skeleton bars while reading and keeps its content when the read fails", async ({
  page,
}) => {
  let release: (() => void) | undefined;
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("https://ogp.example/api/ogp?*", async (route) => {
    await held;
    await route.fulfill({
      status: 502,
      json: { status: "error", message: "failed to fetch metadata" },
      headers: { "access-control-allow-origin": "*" },
    });
  });
  await page.evaluate(() => {
    document.body.innerHTML = `<mk-link-card id="kept" href="https://example.com/b" ogp-origin="https://ogp.example">https://example.com/b<span slot="url">example.com</span></mk-link-card>
      <mk-link-card id="empty" href="https://example.com/c" ogp-origin="https://ogp.example"></mk-link-card>`;
  });
  const state = (id: string) =>
    page.locator(`#${id}`).evaluate((el) => ({
      busy: el
        .shadowRoot!.querySelector('[part="card"]')!
        .getAttribute("aria-busy"),
      skeleton: el.shadowRoot!.querySelectorAll(".sk").length,
      titleShown:
        getComputedStyle(el.shadowRoot!.querySelector('[part="title"]')!)
          .display !== "none",
    }));
  await expect
    .poll(() => state("kept"))
    .toEqual({ busy: "true", skeleton: 2, titleShown: false });
  release?.();
  await expect
    .poll(() => state("kept"))
    .toEqual({ busy: null, skeleton: 0, titleShown: true });
  expect(await page.locator("#kept").evaluate((el) => el.innerHTML)).toBe(
    'https://example.com/b<span slot="url">example.com</span>',
  );
  // With nothing written inside, a failed read leaves a card with the URL and the domain.
  await expect
    .poll(() => page.locator("#empty").evaluate((el) => el.textContent))
    .toBe("https://example.com/cexample.com");
});
