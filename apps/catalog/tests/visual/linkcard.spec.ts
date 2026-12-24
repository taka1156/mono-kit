import { test, expect, type Page } from '@playwright/test';

// mk-link-card layout="auto": large (column, image on top) when card-type is
// summary_large_image or the image is at least 300px wide and landscape (width >= 1.2 x height),
// else small (row). The size comes from the img's width / height attributes when both are set,
// else from the loaded image. No image means small.

const svg = (w: number, h: number) =>
  `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'><rect width='${w}' height='${h}' fill='%23888'/></svg>`;

const direction = (page: Page, id: string) =>
  page.locator(`#${id}`).evaluate((el) => getComputedStyle(el.shadowRoot!.querySelector('[part="card"]')!).flexDirection);

test.beforeEach(async ({ page }) => {
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) => route.abort());
  await page.goto('/?component=button&theme=light&accent=cyan&isolate=1');
  await page.waitForFunction(() => customElements.get('mk-link-card') !== undefined);
});

test('mk-link-card layout="auto" picks large or small from card-type and the image size', async ({ page }) => {
  const card = (id: string, img: string, attrs = '') =>
    `<mk-link-card id="${id}" href="#" layout="auto" ${attrs}>${img}Title<span slot="url">example.com</span></mk-link-card>`;
  await page.evaluate(
    (html) => (document.body.innerHTML = html),
    [
      card('wide', `<img slot="image" src="${svg(1200, 630)}" alt="">`),
      card('square', `<img slot="image" src="${svg(400, 400)}" alt="">`),
      card('narrow', `<img slot="image" src="${svg(280, 140)}" alt="">`),
      card('flat', `<img slot="image" src="${svg(600, 550)}" alt="">`),
      card('type', `<img slot="image" src="${svg(400, 400)}" alt="">`, 'card-type="summary_large_image"'),
      card('none', '', 'card-type="summary_large_image"'),
      card('hint', `<img slot="image" src="${svg(400, 400)}" width="1200" height="630" alt="">`),
      card('wrapped', `<picture slot="image"><img src="${svg(1200, 630)}" alt=""></picture>`),
    ].join(''),
  );
  await expect.poll(() => direction(page, 'wide')).toBe('column');
  await expect.poll(() => direction(page, 'wrapped')).toBe('column');
  await expect.poll(() => direction(page, 'type')).toBe('column');
  await expect.poll(() => direction(page, 'hint')).toBe('column');
  expect(await direction(page, 'square')).toBe('row');
  expect(await direction(page, 'narrow')).toBe('row');
  expect(await direction(page, 'flat')).toBe('row');
  expect(await direction(page, 'none')).toBe('row');
});

test('mk-link-card layout="auto" follows a replaced image and a changed card-type', async ({ page }) => {
  await page.evaluate((src) => {
    document.body.innerHTML = `<mk-link-card id="c" href="#" layout="auto"><img slot="image" src="${src}" alt="">Title</mk-link-card>`;
  }, svg(400, 400));
  await expect.poll(() => direction(page, 'c')).toBe('row');
  await page.evaluate((src) => (document.querySelector('#c img') as HTMLImageElement).setAttribute('src', src), svg(1200, 630));
  await expect.poll(() => direction(page, 'c')).toBe('column');
  await page.evaluate((src) => (document.querySelector('#c img') as HTMLImageElement).setAttribute('src', src), svg(400, 400));
  await expect.poll(() => direction(page, 'c')).toBe('row');
  await page.evaluate(() => document.querySelector('#c')!.setAttribute('card-type', 'summary_large_image'));
  await expect.poll(() => direction(page, 'c')).toBe('column');
});

test('mk-link-card keeps the small card beside its thumbnail on a narrow screen', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.evaluate((src) => {
    document.body.innerHTML = `<mk-link-card id="auto" href="#" layout="auto"><img slot="image" src="${src}" alt="">Title</mk-link-card>
      <mk-link-card id="row" href="#"><span slot="image">OGP</span>Title</mk-link-card>`;
  }, svg(400, 400));
  await expect.poll(() => direction(page, 'auto')).toBe('row');
  // A fixed row card still stacks below 600px, as before.
  expect(await direction(page, 'row')).toBe('column');
});
