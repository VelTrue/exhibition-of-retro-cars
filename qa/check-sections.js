const { chromium } = require('playwright');
const path = require('path');

const BREAKPOINTS = [
  { name: 'desktop', w: 1440, h: 900 },
  { name: 'laptop', w: 1280, h: 800 },
  { name: 'mobile', w: 390, h: 844 },
];

const SECTIONS = [
  '.hero-banner', '#about', '#included', '#schedule', '#gallery', '#spotlight',
  '#exhibitor', '#tickets', '#testimonials', '#partners', '#faq', '#newsletter',
  '#contacts', '.site-footer',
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
    for (const sel of SECTIONS) {
      const el = await page.$(sel);
      if (!el) { console.error(`selector not found: ${sel} at ${bp.name}`); continue; }
      const safeName = sel.replace(/[^a-z0-9]/gi, '');
      const outPath = path.join(__dirname, 'out', `sec-${safeName}-${bp.name}.png`);
      await el.screenshot({ path: outPath });
      console.log('wrote', outPath);
    }
    await page.close();
  }
  await browser.close();
})();
