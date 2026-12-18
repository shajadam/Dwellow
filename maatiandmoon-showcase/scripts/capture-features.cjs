// Captures interactive states (mega menu, search, hero slides, cart drawer, mobile menu).
const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, '..', 'assets', 'shots');
const BASE = 'https://maatiandmoon.in';
const PRODUCT = fs.readFileSync(path.join(OUT, 'product-url.txt'), 'utf8').trim();
// hide off-canvas fixed drawers whose shadow bleeds onto the viewport edge
const hideOff = (page) => page.evaluate(() => {
  for (const el of document.querySelectorAll('body *')) {
    if (getComputedStyle(el).position !== 'fixed') continue;
    const r = el.getBoundingClientRect();
    if (r.left >= innerWidth - 1 || r.right <= 1) el.style.visibility = 'hidden';
  }
});
const step = async (name, fn) => { try { await fn(); console.log('ok', name); } catch (e) { console.log('FAIL', name, e.message.split('\n')[0]); } };

(async () => {
  const b = await chromium.launch();
  const desk = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const mob = await b.newContext({ ...devices['iPhone 14 Pro'], viewport: { width: 393, height: 852 }, deviceScaleFactor: 2 });
  let p = await desk.newPage();
  await p.goto(BASE + '/pages/home', { waitUntil: 'networkidle', timeout: 90000 }).catch(() => {});
  await p.waitForTimeout(2500);
  for (let i = 0; i < 4; i++) await step('hero' + i, async () => {
    await p.locator('button.hero-dot').nth(i).click(); await p.waitForTimeout(2200);
    await p.mouse.move(5, 450);
    await hideOff(p); await p.screenshot({ path: `${OUT}/f-hero-${i + 1}.jpg`, type: 'jpeg', quality: 90 });
  });
  await step('mega', async () => {
    await p.getByRole('link', { name: /Shop ▾/ }).first().hover(); await p.waitForTimeout(1200);
    await hideOff(p); await p.screenshot({ path: `${OUT}/f-mega.jpg`, type: 'jpeg', quality: 90 });
    await p.locator('a.mega-cat', { hasText: 'Healing Crystals' }).first().hover(); await p.waitForTimeout(900);
    await hideOff(p); await p.screenshot({ path: `${OUT}/f-mega-crystals.jpg`, type: 'jpeg', quality: 90 });
  });
  await p.mouse.move(700, 600); await p.waitForTimeout(800);
  await step('search', async () => {
    await p.locator('button.search-btn').first().click(); await p.waitForTimeout(1200);
    await hideOff(p); await p.screenshot({ path: `${OUT}/f-search.jpg`, type: 'jpeg', quality: 90 });
    const inp = p.locator('input[type=search], input[name=q]').filter({ visible: true }).first();
    await inp.pressSequentially('amethyst', { delay: 60 }); await p.waitForTimeout(3000);
    await hideOff(p); await p.screenshot({ path: `${OUT}/f-search-results.jpg`, type: 'jpeg', quality: 90 });
  });
  await p.close();

  p = await desk.newPage();
  await p.goto(BASE + PRODUCT, { waitUntil: 'networkidle', timeout: 90000 }).catch(() => {});
  await p.waitForTimeout(2000);
  await step('cart', async () => {
    await p.getByRole('button', { name: /add to cart/i }).first().click(); await p.waitForTimeout(3500);
    await hideOff(p); await p.screenshot({ path: `${OUT}/f-cart.jpg`, type: 'jpeg', quality: 90 });
  });
  await p.close();

  p = await mob.newPage();
  await p.goto(BASE + '/pages/home', { waitUntil: 'networkidle', timeout: 90000 }).catch(() => {});
  await p.waitForTimeout(2500);
  await step('m-menu', async () => {
    await p.locator('#hamburger').click(); await p.waitForTimeout(1500);
    await hideOff(p); await p.screenshot({ path: `${OUT}/fm-menu.jpg`, type: 'jpeg', quality: 90 });
    const shop = p.locator('a, button, summary').filter({ hasText: /^\s*Shop/ }).filter({ visible: true }).first();
    await shop.click(); await p.waitForTimeout(1200);
    await hideOff(p); await p.screenshot({ path: `${OUT}/fm-menu-shop.jpg`, type: 'jpeg', quality: 90 });
  });
  await p.close();
  p = await mob.newPage();
  await p.goto(BASE + PRODUCT, { waitUntil: 'networkidle', timeout: 90000 }).catch(() => {});
  await p.waitForTimeout(2000);
  await step('m-cart', async () => {
    await p.getByRole('button', { name: /add to cart/i }).first().click(); await p.waitForTimeout(3500);
    await hideOff(p); await p.screenshot({ path: `${OUT}/fm-cart.jpg`, type: 'jpeg', quality: 90 });
  });
  await b.close();
})();
