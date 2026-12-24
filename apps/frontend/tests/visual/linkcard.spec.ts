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

test('mk-link-card leaves the image box out when the image slot is empty', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await page.evaluate(() => {
    document.body.innerHTML = `<mk-link-card id="c" href="#">Title<span slot="url">example.com</span></mk-link-card>`;
  });
  const imageShown = () =>
    page.locator('#c').evaluate((el) => getComputedStyle(el.shadowRoot!.querySelector('[part="image"]')!).display !== 'none');
  await expect.poll(imageShown).toBe(false);
  await page.evaluate(() => document.querySelector('#c')!.insertAdjacentHTML('afterbegin', '<span slot="image">OGP</span>'));
  await expect.poll(imageShown).toBe(true);
  await page.evaluate(() => document.querySelector('#c [slot="image"]')!.remove());
  await expect.poll(imageShown).toBe(false);
});

test('mk-link-card puts a gap between cards that follow each other, and takes mk-prose spacing', async ({ page }) => {
  await page.waitForFunction(() => customElements.get('mk-prose') !== undefined);
  await page.evaluate(() => {
    const card = (id: string) => `<mk-link-card id="${id}" href="#">Title</mk-link-card>`;
    document.body.innerHTML = `<div>${card('a')}${card('b')}</div><mk-prose><p id="p">Text</p>${card('c')}${card('d')}</mk-prose>`;
  });
  const gap = (upper: string, lower: string) =>
    page.evaluate(
      ([u, l]) => document.getElementById(l)!.getBoundingClientRect().top - document.getElementById(u)!.getBoundingClientRect().bottom,
      [upper, lower],
    );
  const space = (name: string) =>
    page.evaluate((n) => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(n)), name);
  expect(await gap('a', 'b')).toBe(await space('--space-4'));
  expect(await gap('p', 'c')).toBe(await space('--space-5'));
  expect(await gap('c', 'd')).toBe(await space('--space-5'));
});

test('mk-link-card keeps the image square-cornered and filling its box inside mk-prose', async ({ page }) => {
  await page.waitForFunction(() => customElements.get('mk-prose') !== undefined);
  await page.evaluate((src) => {
    document.body.innerHTML = `<mk-prose><mk-link-card id="v" href="#" layout="vert"><img slot="image" src="${src}" alt="">Title</mk-link-card>
      <mk-link-card id="r" href="#"><img slot="image" src="${src}" alt="">Title</mk-link-card></mk-prose>`;
  }, svg(400, 400));
  for (const id of ['v', 'r']) {
    const box = await page.locator(`#${id}`).evaluate((el) => {
      const img = el.querySelector('img')!.getBoundingClientRect();
      const frame = el.shadowRoot!.querySelector('[part="image"]')!.getBoundingClientRect();
      return { radius: getComputedStyle(el.querySelector('img')!).borderTopLeftRadius, w: img.width - frame.width, h: img.height - frame.height };
    });
    // The small (row) card keeps 10px between the image and its box, as ogp-card does.
    const inset = id === 'r' ? -20 : 0;
    expect(box).toEqual({ radius: '0px', w: inset, h: inset });
  }
});
