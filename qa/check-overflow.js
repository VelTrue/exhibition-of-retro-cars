const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  await page.goto('http://localhost:4173/index.html', { waitUntil: 'networkidle' });
  const cookieBtn = await page.$('#cookie-accept');
  if (cookieBtn) { await cookieBtn.click(); await page.waitForTimeout(200); }
  await page.evaluate(() => {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
  });
  await page.waitForTimeout(700);

  const offenders = await page.evaluate(() => {
    const clientWidth = document.documentElement.clientWidth;
    const results = [];
    document.querySelectorAll('body *').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.right > clientWidth + 0.5) {
        results.push({
          tag: el.tagName,
          cls: el.className && el.className.toString ? el.className.toString().slice(0,60) : '',
          right: r.right,
          overflowBy: r.right - clientWidth,
        });
      }
    });
    results.sort((a,b) => b.overflowBy - a.overflowBy);
    return results.slice(0, 15);
  });
  console.log(JSON.stringify(offenders, null, 2));
  await browser.close();
})();
