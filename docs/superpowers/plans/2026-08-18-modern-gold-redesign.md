# Modern Gold Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle the existing "Золотая миля" landing page with a bolder, more modern visual system (stronger cards, glow CTAs, a gold-gradient banner, a Было/Стало comparison layout) while keeping the navy/gold palette, Playfair Display headlines, and every section's existing content and structure.

**Architecture:** Pure CSS/HTML changes to `styles.css` and `index.html`. No JS behavior changes, no new sections, no build tooling added to the site itself. A small local-only Playwright QA harness (gitignored) is used to screenshot sections before/after each task for visual verification, since the site has no automated test suite.

**Tech Stack:** Static HTML/CSS (no framework, no build step). Node.js + Playwright + `serve` used only as local dev/QA tooling, not shipped.

**Spec:** [docs/superpowers/specs/2026-08-18-modern-gold-redesign-design.md](../specs/2026-08-18-modern-gold-redesign-design.md)

## Global Constraints

- Keep the navy/gold palette — no red anywhere (spec decision 1).
- Keep Playfair Display for h1/h2 headlines (spec decision 3).
- Same sections, same content/copy — no new sections, no quiz/slider/device-mockup components (spec decision 2 / Out of scope).
- No JS behavior changes (tabs, modals, form submit, cookie banner) — visual only (spec: Out of scope).
- The hero `padding-top: 0` fix on `.hero` (already in `styles.css`, applied earlier this session) must remain intact through every task.
- Every CSS/HTML edit in this plan must be verified with a screenshot (via the QA harness set up in Task 1) before it is committed.

## Spec-vs-code reconciliation (found while planning — read before Task 1)

Re-reading the actual CSS while planning surfaced a few spec items that are
either already true in the code, or not achievable without inventing
content the spec's own "Out of scope" section forbids. Resolved here so no
task tries to "fix" something that isn't broken or invent something that
isn't real:

- **Gallery card hover** — `.exhibit-card:hover` (`styles.css:304`) already
  sets `border-color: var(--gold-500)`. No task needed; confirmed in the
  Task 9 final QA pass.
- **FAQ +/− icon color** — `.faq-q .icon` (`styles.css:387`) already sets
  `color: var(--gold-500)`. No task needed; confirmed in Task 9.
- **Testimonial card background** — `.testimonial-card` (`styles.css:365`)
  already uses `background: var(--navy-800)`. No change needed.
- **Testimonial "gold star icons"** — dropped from scope. There is no
  existing star-rating markup or real rating data in `index.html`;
  inventing a 5-star display would fabricate content, which the spec's
  "Out of scope" section explicitly forbids ("no copy changes beyond..."").
  Testimonials get no task in this plan.
- **Partners form focus glow** — covered automatically by the shared
  `.field-input:focus` change in Task 1 (both `#form-exhibitor` and
  `#form-partner` use `.field-input`). No separate task.
- **Tickets "recommended tier"** — the first tier (`Ранняя регистрация`,
  `.ticket-card.is-featured`) already has a gold border, gradient
  background, and a flag badge ("Осталось 47 мест"). Task 7 only adds the
  glow-gold shadow for full polish; no structural/copy change.

---

## QA harness setup (part of Task 1)

This site has no `package.json` today. Task 1 adds a small, gitignored
Playwright QA harness used only for visual verification during this plan —
nothing here ships to production or is referenced by `index.html`.

---

### Task 1: Design tokens, QA harness, and shared component polish

**Files:**
- Create: `.gitignore`
- Create: `package.json` (via `npm init -y`)
- Create: `qa/shot.js`
- Modify: `styles.css:21-48` (tokens), `styles.css:75` (global h2 scale), `styles.css:99-138` (`.btn-primary`), `styles.css:396-398` (`.field-input:focus`), `styles.css:365` area (testimonial/ticket card hover), plus one new `.icon-medallion` rule.

**Interfaces:**
- Produces: CSS custom properties `--gold-gradient` and `--glow-gold` on `:root`, used by Tasks 6, 7, 8. Produces the `.icon-medallion` class, used by Tasks 2 and 4. Produces `qa/shot.js`, used by every later task's verification step.

- [ ] **Step 1: Create `.gitignore`**

```
node_modules/
qa/out/
```

- [ ] **Step 2: Set up the QA harness**

```bash
npm init -y
npm install --no-save playwright
npx --yes playwright install chromium
mkdir -p qa/out
```

- [ ] **Step 3: Write the screenshot helper**

Create `qa/shot.js`:

```js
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
```

- [ ] **Step 4: Start the static server and take baseline screenshots**

```bash
npx --yes serve -l 4173 . &
sleep 2
node qa/shot.js baseline-hero .hero-banner
node qa/shot.js baseline-tickets '#tickets'
```

Read `qa/out/baseline-hero-desktop.png` and `qa/out/baseline-tickets-desktop.png` to record the "before" state.

- [ ] **Step 5: Add design tokens**

In `styles.css`, inside `:root` (after the existing `--overlay-dark: rgba(9, 11, 15, 0.72);` line), add:

```css
  --gold-gradient: linear-gradient(135deg, var(--gold-300) 0%, var(--gold-500) 55%, var(--gold-700) 100%);
  --glow-gold: 0 8px 28px rgba(201,169,97,0.35);
```

- [ ] **Step 6: Bump the global h2 scale**

In `styles.css`, change:

```css
h2 { font-size: clamp(28px, 4vw, 46px); }
```

to:

```css
h2 { font-size: clamp(30px, 4.4vw, 52px); letter-spacing: -0.01em; }
```

- [ ] **Step 7: Add glow to the primary button**

In `styles.css`, change:

```css
.btn-primary {
  background: var(--gold-500);
  color: var(--navy-950);
}
.btn-primary:hover { background: var(--gold-300); }
```

to:

```css
.btn-primary {
  background: var(--gold-500);
  color: var(--navy-950);
  min-height: 52px;
  box-shadow: var(--glow-gold);
}
.btn-primary:hover { background: var(--gold-300); box-shadow: 0 10px 32px rgba(201,169,97,0.45); }
```

- [ ] **Step 8: Add glow to focused form fields**

In `styles.css`, change:

```css
.field-input:focus { border-color: var(--gold-500); outline: none; }
```

to:

```css
.field-input:focus { border-color: var(--gold-500); outline: none; box-shadow: var(--glow-gold); }
```

- [ ] **Step 9: Add the icon-medallion component**

In `styles.css`, directly after the `.mile-marker span.of { color: var(--smoke-400); }` rule, add:

```css
.icon-medallion {
  display: inline-flex; align-items: center; justify-content: center;
  width: 44px; height: 44px; border-radius: 50%;
  background: rgba(201,169,97,0.12);
  flex-shrink: 0;
}
```

- [ ] **Step 10: Extend hover-lift to testimonial and ticket cards**

In `styles.css`, directly after the `.testimonial-card { ... }` rule, add:

```css
.testimonial-card, .ticket-card {
  transition: transform 0.25s ease, border-color 0.25s ease;
}
.testimonial-card:hover, .ticket-card:hover {
  transform: translateY(-4px); border-color: var(--gold-500);
}
```

- [ ] **Step 11: Re-screenshot and confirm**

```bash
node qa/shot.js task1-hero .hero-banner
node qa/shot.js task1-tickets '#tickets'
```

Read `qa/out/task1-hero-desktop.png` and `qa/out/task1-tickets-desktop.png`.
Confirm: the "Записаться на выставку" button has a soft gold glow under it;
section headings read slightly larger/tighter than baseline; hovering a
ticket card (not screenshottable without a `:hover` simulation, so instead
open `qa/out/task1-tickets-desktop.png` and visually confirm layout is
unchanged — the hover CSS itself will be exercised by a human in the
browser, this step only confirms no layout regression).

- [ ] **Step 12: Commit**

```bash
git add .gitignore package.json qa/shot.js styles.css
git commit -m "Add design tokens, QA harness, and shared component polish for the gold redesign"
```

---

### Task 2: Hero — headline scale and fact-tile medallions

**Files:**
- Modify: `styles.css` (`.hero h1` rule, `.fact-dial` rule)

**Interfaces:**
- Consumes: none beyond global tokens from Task 1.

- [ ] **Step 1: Baseline screenshot**

```bash
node qa/shot.js task2-before .hero-banner
```

- [ ] **Step 2: Increase hero headline scale**

In `styles.css`, change:

```css
.hero h1 { font-size: clamp(48px, 7.5vw, 88px); letter-spacing: 0.01em; text-shadow: 0 4px 30px rgba(0,0,0,0.4); }
```

to:

```css
.hero h1 { font-size: clamp(52px, 8vw, 100px); letter-spacing: -0.01em; text-shadow: 0 4px 30px rgba(0,0,0,0.4); }
```

- [ ] **Step 3: Give the fact-tile dials a medallion background**

In `styles.css`, change:

```css
.fact-dial { width: 40px; height: 40px; flex-shrink: 0; }
```

to:

```css
.fact-dial { width: 40px; height: 40px; flex-shrink: 0; border-radius: 50%; background: rgba(201,169,97,0.12); }
```

- [ ] **Step 4: Screenshot and confirm**

```bash
node qa/shot.js task2-after .hero-banner
```

Read `qa/out/task2-after-desktop.png`, `-laptop.png`, and `-mobile.png`.
Confirm: headline is visibly larger than `task2-before`; the four fact
tiles at the bottom of the hero now show a soft gold circle behind each
dial icon; no text overlaps the header or wraps awkwardly at any
breakpoint; the hero photo crop still shows the car's roof (the
`padding-top: 0` fix from earlier this session).

- [ ] **Step 5: Commit**

```bash
git add styles.css
git commit -m "Scale up hero headline and add gold medallions to fact-tile icons"
```

---

### Task 3: About section — Было/Стало comparison

**Files:**
- Modify: `index.html:152-169` (`#about` section)
- Modify: `styles.css` (About section rules, and the `.about-grid` reference inside the 860px media query)

**Interfaces:**
- Produces: `.about-compare`, `.about-compare-col`, `.about-compare-was`, `.about-compare-now`, `.about-compare-label`, `.about-compare-headline`, `.about-compare-list` classes — scoped to this section only, not reused elsewhere.

- [ ] **Step 1: Baseline screenshot**

```bash
node qa/shot.js task3-before '#about'
```

- [ ] **Step 2: Replace the About section markup**

In `index.html`, replace the entire block from `<section id="about">` through its closing `</section>` (currently lines 152-169) with:

```html
<section id="about">
  <div class="container">
    <div class="section-head reveal">
      <span class="mile-marker"><b>Миля 01</b><span class="of">/ 12 — О выставке</span></span>
      <h2>Не музей за стеклом.<br>Живая история на ходу</h2>
    </div>
    <div class="about-compare">
      <div class="about-compare-col about-compare-was reveal">
        <span class="about-compare-label">Было</span>
        <p class="about-compare-headline">Музей за стеклом</p>
      </div>
      <div class="about-compare-col about-compare-now reveal">
        <span class="about-compare-label">Стало</span>
        <p class="about-compare-headline">Живая история на ходу</p>
        <ul class="about-compare-list">
          <li>Можно подойти вплотную, услышать звук оригинального мотора</li>
          <li>Поговорить с владельцем, который восстанавливал машину своими руками пять лет</li>
          <li>Мы показываем истории людей, которые сохранили эпоху для тех, кто её не застал</li>
        </ul>
      </div>
    </div>
    <div class="stat-line reveal">
      <div><b>6 400</b><span>гостей в 2025 году</span></div>
      <div><b>40+</b><span>частных коллекционеров</span></div>
      <div><b>6</b><span>клубов классического автоспорта</span></div>
    </div>
  </div>
</section>
```

Note: every sentence above is copied verbatim from the previous version of
this section (the two body paragraphs and the H2's own two clauses) — no
new claims were written. The decorative `.about-art` roadster SVG (purely
ornamental, not informational) is dropped since the grid it lived in no
longer exists.

- [ ] **Step 3: Replace the About section CSS**

In `styles.css`, replace this block:

```css
/* ---------- About ---------- */
.about-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 56px; align-items: center; }
.about-copy p { color: var(--smoke-400); font-size: 17px; margin-bottom: 18px; max-width: 56ch; }
.about-copy p:first-of-type { color: var(--cream-100); font-size: 19px; }
.stat-line { display: flex; gap: 32px; margin-top: 28px; padding-top: 24px; border-top: 1px solid var(--line-gold); }
.stat-line div b { display: block; font-family: var(--font-mono); font-size: 28px; color: var(--gold-500); }
.stat-line div span { font-size: 13px; color: var(--smoke-400); }
.about-art { border: 1px solid var(--line-gold); border-radius: var(--radius-md); padding: 32px; background: var(--navy-800); }
.about-art svg { width: 100%; height: auto; }
```

with:

```css
/* ---------- About ---------- */
.about-compare { display: grid; grid-template-columns: 1fr 1.4fr; gap: 40px; margin-top: 8px; }
.about-compare-col { border: 1px solid var(--line-gold); border-radius: var(--radius-md); padding: 32px; background: var(--navy-800); }
.about-compare-label { display: inline-block; font-family: var(--font-mono); font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--smoke-400); margin-bottom: 14px; }
.about-compare-was { opacity: 0.6; }
.about-compare-was .about-compare-headline { font-family: var(--font-display); font-size: 22px; color: var(--smoke-400); }
.about-compare-now { border-color: var(--gold-500); background: linear-gradient(180deg, rgba(201,169,97,0.08), var(--navy-800) 40%); }
.about-compare-now .about-compare-label { color: var(--gold-500); }
.about-compare-now .about-compare-headline { font-family: var(--font-display); font-size: 24px; color: var(--cream-100); margin-bottom: 18px; }
.about-compare-list { list-style: none; }
.about-compare-list li { display: flex; gap: 12px; padding: 9px 0; color: var(--smoke-400); font-size: 15px; }
.about-compare-list li::before { content: "✓"; color: var(--gold-500); font-weight: 700; flex-shrink: 0; }
.stat-line { display: flex; gap: 32px; margin-top: 32px; padding-top: 24px; border-top: 1px solid var(--line-gold); }
.stat-line div b { display: block; font-family: var(--font-mono); font-size: 28px; color: var(--gold-500); }
.stat-line div span { font-size: 13px; color: var(--smoke-400); }
```

- [ ] **Step 4: Fix the now-stale responsive selector**

In `styles.css`, inside the `@media (max-width: 860px)` block, change:

```css
.about-grid, .exhibitor-block, .spotlight, .map-grid { grid-template-columns: 1fr; }
```

to:

```css
.about-compare, .exhibitor-block, .spotlight, .map-grid { grid-template-columns: 1fr; }
```

- [ ] **Step 5: Screenshot and confirm**

```bash
node qa/shot.js task3-after '#about'
```

Read `qa/out/task3-after-desktop.png`, `-laptop.png`, and `-mobile.png`.
Confirm: two side-by-side cards ("Было" muted/narrow, "Стало" gold-bordered
and wider) at desktop/laptop widths; the two cards stack vertically at
mobile width (390px) with no overlapping text; the three stat numbers
(6 400 / 40+ / 6) still render below the comparison, unchanged in style.

- [ ] **Step 6: Commit**

```bash
git add index.html styles.css
git commit -m "Restructure About section into a Было/Стало comparison layout"
```

---

### Task 4: Included cards — icon medallions

**Files:**
- Modify: `index.html:179-184` (six `.included-card` elements)
- Modify: `styles.css` (`.included-card` rule area — add one scoped margin rule)

**Interfaces:**
- Consumes: `.icon-medallion` from Task 1.

- [ ] **Step 1: Baseline screenshot**

```bash
node qa/shot.js task4-before '#included'
```

- [ ] **Step 2: Wrap each card icon in a medallion**

In `index.html`, in the `#included` section, replace each of the six
`<svg width="26" height="26"><use href="#icon-X"/></svg>` occurrences with
a medallion-wrapped, slightly smaller version. Concretely, change:

```html
<div class="included-card reveal"><span class="included-num">01</span><svg width="26" height="26"><use href="#icon-flag"/></svg><h3>Парад ретро-автомобилей</h3><p>Колонна из 30+ машин проезжает по центральной аллее в 15:00 каждый день.</p></div>
<div class="included-card reveal"><span class="included-num">02</span><svg width="26" height="26"><use href="#icon-guide"/></svg><h3>Экспертные экскурсии</h3><p>Гид-историк проводит группы каждый час, рассказывает про каждую эпоху.</p></div>
<div class="included-card reveal"><span class="included-num">03</span><svg width="26" height="26"><use href="#icon-wrench"/></svg><h3>Зона реставрации</h3><p>Мастера показывают вживую, как восстанавливают кузов и салон.</p></div>
<div class="included-card reveal"><span class="included-num">04</span><svg width="26" height="26"><use href="#icon-kid"/></svg><h3>Детская программа</h3><p>Мини-автодром на педальных машинках, мастер-класс по раскраске моделек.</p></div>
<div class="included-card reveal"><span class="included-num">05</span><svg width="26" height="26"><use href="#icon-tag"/></svg><h3>Рынок автостарины</h3><p>Запчасти, литература, значки, модели от частных продавцов.</p></div>
<div class="included-card reveal"><span class="included-num">06</span><svg width="26" height="26"><use href="#icon-note"/></svg><h3>Живая музыка эпохи</h3><p>Джаз и рок-н-ролл 1950–60-х на летней сцене.</p></div>
```

to:

```html
<div class="included-card reveal"><span class="included-num">01</span><span class="icon-medallion"><svg width="22" height="22"><use href="#icon-flag"/></svg></span><h3>Парад ретро-автомобилей</h3><p>Колонна из 30+ машин проезжает по центральной аллее в 15:00 каждый день.</p></div>
<div class="included-card reveal"><span class="included-num">02</span><span class="icon-medallion"><svg width="22" height="22"><use href="#icon-guide"/></svg></span><h3>Экспертные экскурсии</h3><p>Гид-историк проводит группы каждый час, рассказывает про каждую эпоху.</p></div>
<div class="included-card reveal"><span class="included-num">03</span><span class="icon-medallion"><svg width="22" height="22"><use href="#icon-wrench"/></svg></span><h3>Зона реставрации</h3><p>Мастера показывают вживую, как восстанавливают кузов и салон.</p></div>
<div class="included-card reveal"><span class="included-num">04</span><span class="icon-medallion"><svg width="22" height="22"><use href="#icon-kid"/></svg></span><h3>Детская программа</h3><p>Мини-автодром на педальных машинках, мастер-класс по раскраске моделек.</p></div>
<div class="included-card reveal"><span class="included-num">05</span><span class="icon-medallion"><svg width="22" height="22"><use href="#icon-tag"/></svg></span><h3>Рынок автостарины</h3><p>Запчасти, литература, значки, модели от частных продавцов.</p></div>
<div class="included-card reveal"><span class="included-num">06</span><span class="icon-medallion"><svg width="22" height="22"><use href="#icon-note"/></svg></span><h3>Живая музыка эпохи</h3><p>Джаз и рок-н-ролл 1950–60-х на летней сцене.</p></div>
```

- [ ] **Step 3: Add card-scoped medallion spacing**

In `styles.css`, directly after `.included-card:hover { transform: translateY(-4px); border-color: var(--gold-500); }`, add:

```css
.included-card .icon-medallion { margin-top: 8px; }
```

- [ ] **Step 4: Screenshot and confirm**

```bash
node qa/shot.js task4-after '#included'
```

Read `qa/out/task4-after-desktop.png` and `-mobile.png`. Confirm: all six
cards show their icon inside a soft gold circle instead of a bare icon;
card grid layout (3 columns desktop, 1 column mobile) is unchanged.

- [ ] **Step 5: Commit**

```bash
git add index.html styles.css
git commit -m "Add gold icon medallions to the Included cards"
```

---

### Task 5: Schedule — active tab glow

**Files:**
- Modify: `styles.css` (`.tab-btn.is-active` rule)

- [ ] **Step 1: Add glow to the active tab**

In `styles.css`, change:

```css
.tab-btn.is-active { background: var(--gold-500); color: var(--navy-950); }
```

to:

```css
.tab-btn.is-active { background: var(--gold-500); color: var(--navy-950); box-shadow: var(--glow-gold); }
```

- [ ] **Step 2: Screenshot and confirm**

```bash
node qa/shot.js task5-schedule '#schedule'
```

Read `qa/out/task5-schedule-desktop.png`. Confirm the active "День 1"
tab pill has a soft gold glow under it and the timeline below is
unaffected.

- [ ] **Step 3: Commit**

```bash
git add styles.css
git commit -m "Add glow to the active schedule tab"
```

---

### Task 6: Spotlight — dramatic dark panel

**Files:**
- Modify: `styles.css` (`.spotlight-art` rule, and one new `#spotlight` rule)

- [ ] **Step 1: Baseline screenshot**

```bash
node qa/shot.js task6-before '#spotlight'
```

- [ ] **Step 2: Give the section a dark gradient backdrop**

In `styles.css`, directly before the `/* ---------- Spotlight ---------- */` block, add:

```css
#spotlight { background: radial-gradient(ellipse 1200px 600px at 20% 20%, rgba(201,169,97,0.08), transparent 60%), var(--navy-950); }
```

- [ ] **Step 3: Strengthen the photo's shadow/frame**

In `styles.css`, change:

```css
.spotlight-art { background: var(--navy-800); border: 1px solid var(--line-gold); border-radius: var(--radius-md); overflow: hidden; aspect-ratio: 4/3; box-shadow: 0 30px 70px rgba(0,0,0,0.4); }
```

to:

```css
.spotlight-art { background: var(--navy-800); border: 1px solid var(--line-gold); border-radius: var(--radius-md); overflow: hidden; aspect-ratio: 4/3; box-shadow: 0 40px 90px rgba(0,0,0,0.55), 0 0 0 1px rgba(201,169,97,0.15); }
```

- [ ] **Step 4: Screenshot and confirm**

```bash
node qa/shot.js task6-after '#spotlight'
```

Read `qa/out/task6-after-desktop.png` and `-mobile.png`. Confirm: the
section background is now a darker, near-black gradient (visibly darker
than the sections directly above/below it); the Mercedes 300SL photo has a
stronger, subtly gold-tinted shadow/frame; layout (image left, text right
on desktop, stacked on mobile) is unchanged.

- [ ] **Step 5: Commit**

```bash
git add styles.css
git commit -m "Give the Spotlight section a dramatic dark-gradient backdrop"
```

---

### Task 7: Tickets — featured tier glow

**Files:**
- Modify: `styles.css` (`.ticket-card.is-featured` rule)

- [ ] **Step 1: Add glow to the featured ticket card**

In `styles.css`, change:

```css
.ticket-card.is-featured { border-color: var(--gold-500); position: relative; background: linear-gradient(180deg, rgba(201,169,97,0.08), var(--navy-800) 40%); }
```

to:

```css
.ticket-card.is-featured { border-color: var(--gold-500); position: relative; background: linear-gradient(180deg, rgba(201,169,97,0.08), var(--navy-800) 40%); box-shadow: var(--glow-gold); }
```

- [ ] **Step 2: Screenshot and confirm**

```bash
node qa/shot.js task7-tickets '#tickets'
```

Read `qa/out/task7-tickets-desktop.png`. Confirm the "Ранняя регистрация"
card (with the "Осталось 47 мест" flag) now has a visible gold glow
distinguishing it from the other two ticket cards.

- [ ] **Step 3: Commit**

```bash
git add styles.css
git commit -m "Add glow to the featured ticket card"
```

---

### Task 8: Newsletter — gold-gradient closing banner

**Files:**
- Modify: `styles.css` (`.newsletter-box` rule — add an override block directly after it)

**Interfaces:**
- Consumes: `--gold-gradient` from Task 1.

- [ ] **Step 1: Baseline screenshot**

```bash
node qa/shot.js task8-before '#newsletter'
```

- [ ] **Step 2: Apply the gradient banner treatment**

In `styles.css`, directly after this existing rule:

```css
.newsletter-box { display: flex; justify-content: space-between; align-items: center; gap: 40px; flex-wrap: wrap; background: var(--navy-800); border: 1px solid var(--line-gold); border-radius: var(--radius-md); padding: 44px; }
```

add:

```css
.newsletter-box { background: var(--gold-gradient); border: none; }
.newsletter-box .mile-marker b, .newsletter-box h2 { color: var(--navy-950); }
.newsletter-box .mile-marker .of { color: rgba(14,17,22,0.65); }
.newsletter-box .lede { color: rgba(14,17,22,0.72); }
.newsletter-box .field-input { background: rgba(14,17,22,0.9); border-color: rgba(14,17,22,0.3); color: var(--cream-100); }
.newsletter-box .btn-primary { background: var(--navy-950); color: var(--gold-300); box-shadow: 0 8px 24px rgba(14,17,22,0.35); }
.newsletter-box .btn-primary:hover { background: var(--navy-800); }
```

(The second declaration for `.newsletter-box` above wins over the first by
source order, per normal CSS cascade — this is why it's added directly
after rather than merged into the first rule, keeping the base layout
rule and the color-scheme override easy to tell apart.)

- [ ] **Step 3: Screenshot and confirm**

```bash
node qa/shot.js task8-after '#newsletter'
```

Read `qa/out/task8-after-desktop.png` and `-mobile.png`. Confirm: the
newsletter box now renders as a solid gold gradient panel; the heading and
eyebrow label are dark navy (readable against gold); the email input is
dark with cream text; the "Подписаться" button is dark navy with a gold
label (inverted from its usual gold-with-navy-label look elsewhere on the
page); no white/unreadable text anywhere in the block.

- [ ] **Step 4: Commit**

```bash
git add styles.css
git commit -m "Turn the newsletter box into a gold-gradient closing banner"
```

---

### Task 9: Footer/contacts darken + final full-site QA pass

**Files:**
- Modify: `styles.css` (`.site-footer` rule, one new `#contacts` rule)

- [ ] **Step 1: Darken the footer and contacts section**

In `styles.css`, change:

```css
.site-footer { padding: 64px 0 36px; border-top: 1px solid var(--line-gold); }
```

to:

```css
.site-footer { padding: 64px 0 36px; border-top: 1px solid var(--line-gold); background: var(--navy-950); }
```

And directly before the `/* ---------- Footer ---------- */` comment, add:

```css
#contacts { background: var(--navy-950); }
```

- [ ] **Step 2: Screenshot the footer**

```bash
node qa/shot.js task9-footer '.site-footer'
```

Read `qa/out/task9-footer-desktop.png`. Confirm the footer is visibly
darker than the sections above it, text stays readable.

- [ ] **Step 3: Commit the footer change**

```bash
git add styles.css
git commit -m "Darken the contacts and footer sections for stronger closing contrast"
```

- [ ] **Step 4: Full-page regression pass**

```bash
node qa/shot.js final-full
```

(No selector argument — this captures a full-page screenshot at all three
breakpoints.) Read `qa/out/final-full-desktop.png`,
`qa/out/final-full-laptop.png`, and `qa/out/final-full-mobile.png` top to
bottom. Confirm for each:
- No overlapping text, no broken grids, no section bleeding into another.
- The hero photo still shows the car's roof with no gray gap above it
  (the `padding-top: 0` fix from earlier this session).
- Gold accents (buttons, medallions, glows, the newsletter banner) render
  consistently — no leftover red, no broken gradients.
- The About section's Было/Стало cards stack correctly on mobile.

If anything looks wrong, fix it now with a follow-up commit before
finishing — do not leave a known regression for a later task, this is the
last one.

- [ ] **Step 5: Stop the QA server**

```bash
kill %1 2>/dev/null || true
```

(Stops the background `serve` process started in Task 1, Step 4, if it's
still the current shell's job 1; if it was started in a different shell,
find and stop it with `lsof -ti:4173 -sTCP:LISTEN | xargs -r kill` instead.)
