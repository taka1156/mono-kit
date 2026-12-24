import { test, expect } from '@playwright/test';

// mk-list: only the selected item is in the Tab order; the arrow keys, Home and End move the
// focus without selecting and skip a disabled item; Enter, Space and a click select.

test('mk-list moves the focus with the arrow keys and selects with Enter, Space and a click', async ({ page }) => {
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) => route.abort());
  await page.goto('/?component=list&selected=概要&disabled=on&isolate=1');
  await page.waitForFunction(() => customElements.get('mk-list') !== undefined);
  await page.evaluate(() => {
    const w = window as unknown as { changes: string[] };
    w.changes = [];
    document.querySelector('#canvas mk-list')!.addEventListener('mk-change', (e) => w.changes.push((e as CustomEvent).detail.value));
  });
  const item = (i: number) => page.locator('#canvas mk-list-item').nth(i).locator('[role=option]');
  await expect(item(0)).toHaveAttribute('tabindex', '0');
  await expect(item(1)).toHaveAttribute('tabindex', '-1');
  await item(0).focus();
  await page.keyboard.press('ArrowDown');
  await expect(item(1)).toBeFocused();
  await expect(item(0)).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('End');
  await expect(item(2)).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(item(2)).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(item(2)).toHaveAttribute('aria-selected', 'true');
  await expect(item(0)).toHaveAttribute('aria-selected', 'false');
  await page.keyboard.press('Home');
  await expect(item(0)).toBeFocused();
  await page.keyboard.press(' ');
  await expect(item(0)).toHaveAttribute('aria-selected', 'true');
  await item(1).click();
  await expect(item(1)).toHaveAttribute('aria-selected', 'true');
  await item(3).click({ force: true });
  await expect(item(3)).toHaveAttribute('aria-selected', 'false');
  const changes = await page.evaluate(() => (window as unknown as { changes: string[] }).changes);
  expect(changes).toEqual(['item-3', 'item-1', 'item-2']);
});

test('the catalog opens its component list from the menu button and closes it on a pick', async ({ page }) => {
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) => route.abort());
  await page.goto('/?component=button');
  await page.waitForFunction(() => customElements.get('mk-list') !== undefined);
  const menu = page.locator('#menu button');
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await menu.click();
  await expect(page.locator('#drawer dialog')).toBeVisible();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  // Opening puts the focus on the current component, so the arrow keys work at once.
  await expect(page.locator('#list mk-list-item[value="button"] [role=option]')).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.locator('#list mk-list-item[value="link"] [role=option]')).toBeFocused();
  await page.locator('#list mk-list-item[value="list"] [role=option]').click();
  await expect(page.locator('#drawer dialog')).toBeHidden();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await expect(page.locator('#sname')).toHaveText('List');
  await menu.click();
  await expect(page.locator('#list mk-list-item[value="list"] [role=option]')).toHaveAttribute('aria-selected', 'true');
  await page.keyboard.press('Escape');
  await expect(page.locator('#drawer dialog')).toBeHidden();
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
});

test('the catalog drawer opens on the left below the header, with 部品 and その他', async ({ page }) => {
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) => route.abort());
  await page.goto('/?component=button');
  await page.waitForFunction(() => customElements.get('mk-dialog') !== undefined);
  await page.locator('#menu button').click();
  const dialog = page.locator('#drawer dialog');
  await expect(dialog).toBeVisible();
  const bar = await page.locator('body > .bar').boundingBox();
  const box = await dialog.boundingBox();
  expect(box!.x).toBe(0);
  expect(box!.y).toBeGreaterThanOrEqual(bar!.y + bar!.height - 1);
  await expect(page.locator('#drawer .drawer-h')).toHaveText(['部品', 'その他']);
  await expect(page.locator('#drawer mk-nav a')).toHaveAttribute('href', './ogp');
});
