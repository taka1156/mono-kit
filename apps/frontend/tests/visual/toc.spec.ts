import { test, expect } from "@playwright/test";

// mk-toc: while the page scrolls, the link of the last heading past the offset line gets
// aria-current="location" and mk-change fires with its href (also for the first one).

test("mk-toc marks the heading being read and fires mk-change", async ({
  page,
}) => {
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) =>
    route.abort(),
  );
  await page.goto(
    "/catalog?component=button&theme=light&accent=cyan&isolate=1",
  );
  await page.waitForFunction(() => customElements.get("mk-toc") !== undefined);
  await page.evaluate(() => {
    document.body.innerHTML = `<mk-toc label="目次" offset="10" style="position:fixed;top:0;right:0">
      <a href="#a">A</a><a href="#b" data-level="3">B</a><a href="#c">C</a></mk-toc>
      <h2 id="a" style="margin:0 0 1200px">A</h2><h3 id="b" style="margin:0 0 1200px">B</h3><h2 id="c" style="margin:0 0 1200px">C</h2>`;
    (window as unknown as { changes: Array<string> }).changes = [];
    document
      .querySelector("mk-toc")!
      .addEventListener("mk-change", (e) =>
        (window as unknown as { changes: Array<string> }).changes.push(
          (e as CustomEvent).detail.href,
        ),
      );
  });
  const current = () => page.locator('mk-toc a[aria-current="location"]');
  await expect(current()).toHaveText("A");
  await page.evaluate(() =>
    scrollTo(0, document.getElementById("b")!.offsetTop - 5),
  );
  await expect(current()).toHaveText("B");
  await page.evaluate(() =>
    scrollTo(0, document.getElementById("c")!.offsetTop),
  );
  await expect(current()).toHaveText("C");
  await expect(page.locator("mk-toc a[aria-current]")).toHaveCount(1);
  expect(
    await page.evaluate(
      () => (window as unknown as { changes: Array<string> }).changes,
    ),
  ).toEqual(["#a", "#b", "#c"]);
});

test("mk-app-bar hides the nav and shows the menu slot when narrower than collapse", async ({
  page,
}) => {
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) =>
    route.abort(),
  );
  await page.goto(
    "/catalog?component=appbar&width=wide&theme=light&accent=cyan&isolate=1",
  );
  await page.waitForFunction(
    () => customElements.get("mk-app-bar") !== undefined,
  );
  await expect(page.locator("#canvas mk-nav a").first()).toBeVisible();
  await expect(page.locator("#canvas mk-menu-button button")).toBeHidden();
  await page.goto(
    "/catalog?component=appbar&width=narrow&theme=light&accent=cyan&isolate=1",
  );
  await expect(page.locator("#canvas mk-menu-button button")).toBeVisible();
  await expect(page.locator("#canvas mk-nav a").first()).toBeHidden();
});

test("mk-tag with a link inside keeps the tag size and takes a 36px-high click area", async ({
  page,
}) => {
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) =>
    route.abort(),
  );
  await page.goto(
    "/catalog?component=tag&link=on&selected=on&theme=light&accent=cyan&isolate=1",
  );
  await page.waitForFunction(() => customElements.get("mk-tag") !== undefined);
  const link = page.locator("#canvas mk-tag a").first();
  const box = await link.boundingBox();
  expect(box!.height).toBeGreaterThanOrEqual(36);
  await page.goto(
    "/catalog?component=tag&link=off&selected=on&theme=light&accent=cyan&isolate=1",
  );
  const plain = await page
    .locator("#canvas mk-tag")
    .first()
    .evaluate(
      (el) =>
        el.shadowRoot!.querySelector("span")!.getBoundingClientRect().height,
    );
  await page.goto(
    "/catalog?component=tag&link=on&selected=on&theme=light&accent=cyan&isolate=1",
  );
  const linkedRow = await page
    .locator("#canvas mk-tag")
    .first()
    .evaluate(
      (el) =>
        el.shadowRoot!.querySelector("span")!.getBoundingClientRect().height,
    );
  expect(Math.abs(linkedRow - plain)).toBeLessThanOrEqual(1);
});

test("mk-tag with an icon shows a 20px icon, linked or not at the same height, and the icon of a linked tag is part of the link", async ({
  page,
}) => {
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) =>
    route.abort(),
  );
  const spanBox = () =>
    page
      .locator("#canvas mk-tag")
      .first()
      .evaluate((el) => {
        const r = el.shadowRoot!.querySelector("span")!.getBoundingClientRect();
        return { height: r.height, left: r.left, width: r.width };
      });
  await page.goto(
    "/catalog?component=tag&link=off&icon=off&theme=light&accent=cyan&isolate=1",
  );
  await page.waitForFunction(() => customElements.get("mk-tag") !== undefined);
  const plain = await spanBox();
  await page.goto(
    "/catalog?component=tag&link=off&icon=on&theme=light&accent=cyan&isolate=1",
  );
  const withIcon = await spanBox();
  const iconSize = await page
    .locator('#canvas mk-tag [slot="icon"]')
    .first()
    .evaluate((el) => el.getBoundingClientRect().height);
  expect(iconSize).toBe(20);
  // The tag grows by the extra padding only (2px above and below), not by the icon.
  expect(Math.abs(withIcon.height - (plain.height + 4))).toBeLessThanOrEqual(1);
  await page.goto(
    "/catalog?component=tag&link=on&icon=on&theme=light&accent=cyan&isolate=1",
  );
  const linked = await spanBox();
  expect(Math.abs(linked.height - withIcon.height)).toBeLessThanOrEqual(1);
  // The point at the middle of the icon belongs to the link, and the link starts at the tag's edge.
  const hit = await page
    .locator("#canvas mk-tag")
    .first()
    .evaluate((el) => {
      const icon = el.querySelector('[slot="icon"]')!.getBoundingClientRect();
      const a = el.querySelector("a")!;
      const at = document.elementFromPoint(
        icon.left + icon.width / 2,
        icon.top + icon.height / 2,
      );
      return {
        inLink: at === a || a.contains(at),
        linkLeft: a.getBoundingClientRect().left,
      };
    });
  expect(hit.inLink).toBe(true);
  expect(Math.abs(hit.linkLeft - linked.left)).toBeLessThanOrEqual(1);
});
