// Captures real screenshots of maatiandmoon.in for the showcase video.
// Usage: node scripts/capture.cjs [outDir]
const { chromium, devices } = require('playwright');
const fs = require('fs'), path = require('path');
const OUT = process.argv[2] || path.join(__dirname, '..', 'assets', 'shots');
fs.mkdirSync(OUT, { recursive: true });
const BASE = 'https://maatiandmoon.in';

async function settle(page) {
  // scroll gradually so scroll-reveal animations + lazy images fire, then return to top
  await page.evaluate(async () => {
    const step = Math.max(200, innerHeight / 3);
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y); await new Promise(r => setTimeout(r, 140));
    }
    window.scrollTo(0, document.documentElement.scrollHeight);
    await new Promise(r => setTimeout(r, 600));
    window.scrollTo(0, 0);
  });
  await page.waitForTimeout(1500);
  // force any remaining reveal-on-scroll elements visible
  await page.addStyleTag({ content: `[class*="reveal"],[class*="animate"],[data-aos],.fade-in,.scroll-trigger{opacity:1!important;transform:none!important;visibility:visible!important}` });
  // hide off-canvas drawers (their box-shadow bleeds onto the right edge of captures)
  await page.evaluate(() => {
    for (const el of document.querySelectorAll('body *')) {
      const cs = getComputedStyle(el);
      if (cs.position !== 'fixed') continue;
      const r = el.getBoundingClientRect();
      if (r.left >= innerWidth - 1 || r.right <= 1) el.style.visibility = 'hidden';
    }
  });
  await page.waitForTimeout(300);
}

async function shoot(ctx, name, url, opts = {}) {
  const page = await ctx.newPage();
  await page.goto(BASE + url, { waitUntil: 'networkidle', timeout: 90000 }).catch(e => console.log('goto', url, e.message));
  await page.waitForTimeout(2000);
  await settle(page);
  await page.screenshot({ path: `${OUT}/${name}.jpg`, type: 'jpeg', quality: 90 });
  if (opts.full !== false) await page.screenshot({ path: `${OUT}/${name}-full.jpg`, type: 'jpeg', quality: 88, fullPage: true });
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  console.log(name, url, 'scrollHeight', h);
  return page;
}

(async () => {
  const browser = await chromium.launch();
  const desk = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  const tab = await browser.newContext({ viewport: { width: 820, height: 1180 }, deviceScaleFactor: 1.5, isMobile: true, hasTouch: true });
  const mob = await browser.newContext({ ...devices['iPhone 14 Pro'], viewport: { width: 393, height: 852 }, deviceScaleFactor: 2 });

  // --- desktop
  await (await shoot(desk, 'd-intro', '/')).close();
  const dh = await shoot(desk, 'd-home', '/pages/home');
  // product link discovery
  const prod = await dh.evaluate(() => [...document.querySelectorAll('a[href*="/products/"]')].map(a => a.getAttribute('href'))[0]);
  console.log('product link', prod);
  await dh.close();
  const dc = await shoot(desk, 'd-collection', '/collections/healing-crystals');
  const prod2 = await dc.evaluate(() => [...document.querySelectorAll('a[href*="/products/"]')].map(a => a.getAttribute('href'))[0]);
  console.log('collection product link', prod2);
  await dc.close();
  const P = (prod2 || prod || '').split('?')[0];
  if (P) await (await shoot(desk, 'd-product', P)).close();
  await (await shoot(desk, 'd-about', '/pages/about')).close();
  fs.writeFileSync(`${OUT}/product-url.txt`, P);

  // --- tablet
  await (await shoot(tab, 't-intro', '/', { full: false })).close();
  await (await shoot(tab, 't-home', '/pages/home')).close();

  // --- mobile
  await (await shoot(mob, 'm-intro', '/', { full: false })).close();
  await (await shoot(mob, 'm-home', '/pages/home')).close();
  await (await shoot(mob, 'm-collection', '/collections/healing-crystals')).close();
  if (P) await (await shoot(mob, 'm-product', P)).close();
  await browser.close();
})();
