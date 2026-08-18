// qa/shot.js — usage: node qa/shot.js <output-name> [css-selector]
// Requires a static server for this repo running at http://localhost:4173
// (start one with: npx --yes serve -l 4173 .)
// Screenshots at desktop/laptop/mobile widths into qa/out/.
const { chromium } = require('playwright');
const path = require('path');

const outName = process.argv[2];
const selector = process.argv[3] || null;
if (!outName) {
  console.error('usage: node qa/shot.js <output-name> [css-selector]');
  process.exit(1);
}

const BREAKPOINTS = [
  { name: 'desktop', w: 1440, h: 900 },
  { name: 'laptop', w: 1280, h: 800 },
  { name: 'mobile', w: 390, h: 844 },
];

(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  for (const bp of BREAKPOINTS) {
    const page = await (await browser.newContext({ viewport: { width: bp.w, height: bp.h } })).newPage();
    await page.goto('http://localhost:4173/index.html', { waitUntil: 'networkidle' });
    const cookieBtn = await page.$('#cookie-accept');
    if (cookieBtn) { await cookieBtn.click(); await page.waitForTimeout(200); }
    await page.evaluate(() => {
      document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
    });
    await page.waitForTimeout(700);
    const outPath = path.join(__dirname, 'out', `${outName}-${bp.name}.png`);
    if (selector) {
      const el = await page.$(selector);
      if (!el) { console.error(`selector not found: ${selector} at ${bp.name}`); process.exit(1); }
      await el.screenshot({ path: outPath });
    } else {
      await page.screenshot({ path: outPath, fullPage: true });
    }
    console.log('wrote', outPath);
    await page.close();
  }
  await browser.close();
})();
