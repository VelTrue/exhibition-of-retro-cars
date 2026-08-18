# Golden Mile — Modern Gold Redesign

**Date:** 2026-08-18
**Status:** Approved design, pending implementation plan

## Context

The current landing page ("Золотая миля" / Golden Mile retro-car exhibition)
uses a warm vintage-luxury visual language: navy + gold palette, Playfair
Display serif headlines, museum-photograph imagery. The user wants a more
modern, bold visual treatment inspired by a Behance case study for a car
import/paperwork service ("Сайт для услуг оформления авто" —
behance.net/gallery/249710501).

The reference uses: near-black backgrounds, a saturated red accent, large
bold sans-serif headlines (often uppercase), pill-shaped glowing CTA
buttons, dark cards with icon medallions, a gradient "Результат" (Result)
banner block, a two-column "Было / Цель" (Before/Goal) comparison layout,
and dramatic studio car photography.

Behance blocks automated/headless browser access (429), so the reference
was reviewed via screenshots the user provided directly (12 images covering
desktop and mobile flows).

## Decisions from brainstorming

1. **Palette:** Keep the existing navy/gold identity — do not switch to
   red/black. Borrow the reference's *structure and delivery* (bold cards,
   strong CTAs, confident contrast) with gold as the accent instead of red.
   This preserves the "Золотая миля" brand association.
2. **Scope:** Redesign the entire existing landing page — same sections,
   same content and copy, no new sections or interactive gimmicks (no
   quiz, no device mockups, no before/after image slider). Restyle, don't
   rewrite.
3. **Typography:** Keep Playfair Display serif for headlines (h1/h2) to
   preserve the vintage/editorial character; increase scale and tracking
   for more visual weight. Body/labels stay Inter/JetBrains Mono as today.
4. **Intensity — "Approach A: Restrained echo":** Adopt the reference's
   structural DNA (full-bleed dark sections, bold icon-badge cards, a
   strong gradient CTA banner, checklist-driven comparison layout) without
   loud gimmicks like giant translucent section-divider words or laptop/
   tablet mockup composites. Everything must stay appropriate for a
   cultural exhibition, not a tech/service business.

## Design tokens (additions/changes to `:root` in styles.css)

- Existing `--navy-950/900/800/700`, `--gold-500/300/700`, `--cream-100`,
  `--smoke-400`, `--racing-green`, `--line-gold` stay as-is — they're
  already dark enough to match the reference's near-black base.
- **New:** `--gold-gradient: linear-gradient(135deg, var(--gold-300) 0%, var(--gold-500) 55%, var(--gold-700) 100%)`
  — used for exactly one component: the newsletter/final CTA banner (the
  gold analogue of the reference's red "Результат" band). Not reused
  elsewhere, to keep it a single strong beat rather than a repeated motif.
- **New:** `--glow-gold: 0 8px 28px rgba(201,169,97,0.35)` — glow shadow
  for primary buttons and focused form fields.
- Headline scale: bump `.hero h1` and section `h2` clamp() max values up
  modestly (roughly +10–15%) and tighten `letter-spacing` slightly for
  more visual weight, echoing the reference's oversized wordmark without
  changing font family.

## Shared component changes

- **`.btn-primary`**: add `box-shadow: var(--glow-gold)`; slightly taller
  (min-height 50–52px) for more presence.
- **Icon badges**: new `.icon-medallion` pattern — a circular
  `rgba(201,169,97,0.12)` background with gold-stroke icon centered
  inside, replacing today's flat inline SVGs in `.fact-tile`,
  `.included-card`, `.fact-dial`. Same SVG icons, new circular container.
- **Cards** (`.included-card`, testimonial cards, ticket cards): consistent
  `border: 1px solid var(--line-gold)`, `background: var(--navy-800)`,
  slightly larger `border-radius`, existing hover-lift (`translateY(-4px)`)
  kept, border brightens to `--gold-500` on hover (already true for
  `.included-card`, extend to testimonial/ticket cards).
- **Form fields** (`.field-input`): dark rounded background (already
  navy-800-ish), on `:focus` add `box-shadow: var(--glow-gold)` and border
  color `--gold-500` instead of the current plain outline.
- **`.mile-marker` eyebrow labels**: unchanged style (mono, uppercase,
  gold) — already matches the reference's small-caps section labels like
  "UX SYSTEM" / "SEO SYSTEM".

## Section-by-section treatment

1. **Header/nav** — no structural change; slightly tighter logo
   letter-spacing for more confidence.
2. **Hero** — headline scale increase per tokens above; the four
   `.fact-tile` items switch their flat icons to `.icon-medallion`
   badges. (Note: the hero image crop/`padding-top` fix already applied
   in this session — `.hero { padding-top: 0; }` — must be preserved;
   it is unrelated to this redesign but touches the same section.)
3. **About ("Не музей за стеклом")** — restructure from the current
   plain two-column text+art grid into a two-column **"Было / Стало"**
   (Before/Now) comparison card: left column "Было" with muted/neutral
   styling and a short list of the old state (cars behind glass, distant,
   static), right column "Стало" with gold-accented checkmarks and the
   new state (touchable, running, alive) — directly echoing the
   reference's Было/Цель split, but content drawn from the existing
   `about` copy (no new claims invented).
4. **Included ("Что вас ждёт")** — cards keep current grid; icons become
   `.icon-medallion`; hover treatment unchanged.
5. **Schedule** — no structural change; tab pills get the glow-gold
   treatment when active (visual polish only).
6. **Gallery (exhibit grid)** — card border brightens to gold on hover
   (currently neutral `--line-gold` only).
7. **Spotlight ("Машина, ради которой стоит приехать")** — treat as a
   dramatic full-bleed dark panel: existing car photo on a navy gradient
   background with the headline overlaid, similar staging to the
   reference's single-hero-car panels. No new imagery required — reuse
   existing spotlight photo asset.
8. **Exhibitor form** — inputs get the glow-gold focus treatment from the
   shared component change; no layout change.
9. **Tickets** — the recommended/mid tier gets a gold-bordered
   "рекомендуем" highlight (border + subtle glow), echoing the
   reference's emphasized CTA blocks. Other tiers unchanged.
10. **Testimonials** — cards darken to `--navy-800`, star icons render in
    gold instead of current color.
11. **Partners form** — same glow-gold field treatment as exhibitor form.
12. **FAQ** — accordion unchanged structurally; +/− toggle icons render
    in gold.
13. **Newsletter** — becomes the one `--gold-gradient` banner in the
    page: full-width gradient panel, dark navy text for contrast, CTA
    button in navy-on-gold (inverted from the site's usual gold-on-navy)
    — the single strong closing beat, mirroring the reference's
    "Результат" band before its footer.
14. **Contacts/footer** — background shifts to the darkest navy
    (`--navy-950`) for a stronger footer/body contrast, matching the
    reference's near-black footer.

## Out of scope

- No new sections, no quiz/slider/device-mockup components.
- No copy changes beyond what's needed to fit the Было/Стало restructure
  (reusing existing sentences, just re-flowing them into two columns).
- No red accent color anywhere.
- No changes to JS behavior (tabs, modals, form submission, cookie
  banner) — visual only.

## Testing / verification approach

Since this is a static HTML/CSS site with no test suite, verification is
visual: render the page with a local static server + headless Chromium
(Playwright, already set up in this session) and screenshot every section
at three breakpoints (desktop ~1440px, laptop ~1280px, mobile ~390px)
before/after, confirming:
- No layout regressions (overlapping text, broken grids, cut-off content).
- Gold glow/medallion/gradient treatments render as intended in both the
  affected components and their hover/focus states.
- The hero padding-top fix from earlier in this session remains intact.

## Risks / open questions

- The "Было/Стало" restructure touches copy flow more than pure styling —
  during implementation, keep sentences verbatim from the current `about`
  section content, just split across two labeled columns, to avoid
  scope-creep into copywriting.
