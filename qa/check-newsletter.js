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

  const info = await page.evaluate(() => {
    const box = document.querySelector('.newsletter-box');
    const form = document.querySelector('.newsletter-form');
    const h2 = document.querySelector('.newsletter-box h2');
    const btn = document.querySelector('.newsletter-box .btn-primary');
    const input = document.querySelector('.newsletter-box .field-input');
    function rectInfo(el) {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { left: r.left, right: r.right, width: r.width, scrollWidth: el.scrollWidth, clientWidth: el.clientWidth };
    }
    return {
      bodyScrollWidth: document.body.scrollWidth,
      docClientWidth: document.documentElement.clientWidth,
      box: rectInfo(box),
      form: rectInfo(form),
      h2: rectInfo(h2),
      btn: rectInfo(btn),
      input: rectInfo(input),
      hasHorizontalOverflow: document.body.scrollWidth > document.documentElement.clientWidth,
    };
  });
  console.log(JSON.stringify(info, null, 2));

  await page.evaluate(() => document.querySelector('#newsletter').scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'qa/out/task9-newsletter-viewport-mobile.png' });

  await browser.close();
})();
