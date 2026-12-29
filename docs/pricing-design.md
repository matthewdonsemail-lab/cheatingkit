# Pricing Hero & Plan Cards (`PricingPage.jsx`, `cyber.css`, `Backers.jsx`)

Design and layout rules for CyberKit's `/pricing/` hero section and its shared components. Point agents at this document whenever editing `src/cyber/PricingPage.jsx`, the `.pricing-*` rules in `src/cyber/cyber.css`, or `src/components/Backers.jsx`.

---

## 1. Desktop vs. Mobile Layout (`.pricing-hold`)

- **Two-column desktop split (`> 60rem`)**: `.pricing-hold` (`max-width: 90rem; padding-inline: var(--gutter)`) is a horizontal flex row (`align-items: center; justify-content: space-between`).
  - **Left column (`.hero-offer`)**: Holds the top cross-product slab (`.hero-also`), `<h1>`, body line, and `<Backers accent />` stacked together. **Never** split `.hero-offer` and `<Backers />` above and below the pricing cards.
  - **Right column (`.pricing-frame`)**: Holds `.pricing-card-row` (the two `.scene-card.pricing-card` cards side-by-side at `clamp(14.75rem, 18.5vw, 17rem)` each) and `<p className="pricing-fine">` directly underneath them.
- **Tight top clearance**: `.pricing-cards.hero.is-offer` uses `padding-block: clamp(6.75rem, 9vw, 8.5rem) 4rem` (`6rem` top below `44rem`) — just enough to clear the fixed `.site-header` (`top: 1rem`, `height: 3.875rem`) without dead vertical space.
- **Responsive stacking & mobile safety**:
  - **Never** put unconstrained `width: max-content` on `.pricing-hold` inside `overflow: hidden` — on narrow screens that clips `<h1>` and the right-hand card off the viewport.
  - Below `60rem`: `.pricing-hold` switches to `flex-direction: column; align-items: flex-start`, and `.pricing-cards.is-offer .hero-scene` stays `inset: 0; height: auto` so the water canvas covers the section instead of dropping to the bottom like the home page's `SiteTour`.
  - Below `44rem`: `.pricing-card-row` stacks to `flex-direction: column; width: 100%` with full-width cards (`width: 100%; min-height: auto`).

---

## 2. Hero `<h1>` & `<GlitchWord>` Parity

- **Use the live `<GlitchWord>` component, never static DOM snapshots**: `<h1>` must render `page.title[0]` and `withWords(page.title[1], page.words)` using `<GlitchWord words={page.words} />` (matching `src/components/Hero.jsx`), cycling cleanly between `hackers` (grey `.slab`) and `AI agents` (orange `<mark>`).
- **Never** hardcode `.is-breaking` or garbled `data-text` strings directly in JSX. `<GlitchWord>` manages frame stepping, pauses while off-screen or when the tab is hidden, and rests on the first word under `prefers-reduced-motion: reduce`.

---

## 3. Plan Tags (`<mark>`) Inside `.scene-card-body` & Card Animation

- **Inside `.scene-card-body`, never outside**: Each plan's badge (`Best value`, `Limited time only`) renders as `{card.tag && <mark className="pricing-card-tag">{card.tag}</mark>}` at the top of `.scene-card-body`.
  - **Never** render plan `<mark>` tags in a detached row outside the cards (e.g. `.pricing-marks`), and **never** place them in the grey `.scene-card > b` header (per `docs/design.md`, the accent never goes in a card's grey header or left rail).
- **Part of the card's wipe animation**:
  - `.pricing-card-tag` uses `background: linear-gradient(var(--accent), var(--accent)) no-repeat 0 0 / 100% 100%` with `animation: mark-wipe .55s cubic-bezier(.3, 0, .1, 1) .15s backwards` and clears `.is-offer mark::before` (`content: none`).
  - The `<dl>` rows follow in staggered order via `--r`: `.pricing-card .is-in dd`, `dd::before`, and `dd::after` run `value-show` / `value-wipe` with `animation-delay: calc(.25s + var(--r) * .25s)` and `animation-fill-mode: backwards`.
  - Under `prefers-reduced-motion: reduce`, animations are disabled and the final state renders immediately.

---

## 4. Plan Title & Standalone Price Line

- **Single-line plan name + standalone price**:
  - `.pricing-card > b` shows only the plan name (`Yearly`, `Monthly`) on one line (`white-space: nowrap`).
  - `.pricing-card-price` shows **only** the actual price (`$299`, `$24.97`) on one line in large monospace type (`font: 700 clamp(2rem, 3vw, 2.5rem)/1.05 var(--font-mono); white-space: nowrap`).
  - **Never** append qualifier phrases (`a year — $1,800 monthly`, `first month`) into `.pricing-card-price` — at display size they wrap into multi-line blocks, and those details already live in the `<dl>` rows directly below (`A year` / `Monthly would be`, `First month` / `Then`).

---

## 5. Centered Fine Print Under the Cards (`.pricing-fine`)

- `<p className="pricing-fine">` lives **inside** `.pricing-frame`, directly below `.pricing-card-row`.
- `.pricing-frame` uses `display: grid` so `.pricing-card-row` defines the column's intrinsic width, while `.pricing-cards.hero.is-offer p.pricing-fine` uses `width: 0; min-width: 100%; text-align: center; text-wrap: balance` (and high enough specificity to override `.hero.is-offer p`). That keeps the disclaimer centered across the exact width of the two cards without widening the right column.

---

## 6. Orange Accent Variant for Fund Logos (`<Backers accent />`)

- Passing `accent` to `<Backers proof={...} accent />` adds `.is-accent` to `.hero-proof`.
- **Keep logos and names white**: The pixel-drawn SVG logos (`fill="#fafafa"`) and adjacent fund names (`color: var(--paper)`) stay pure white for contrast.
- **Turn box, dither gradient, and corner ticks orange**: `.is-offer .hero-proof.is-accent .slab` sets:
  - `background-color: var(--accent-dim)` (dark warm orange box fill),
  - `--tone: var(--accent)` with `.slab::before { opacity: .34; mask-repeat: repeat-y; }` (right-to-left orange dither gradient spanning the full slab height),
  - `--corner: var(--accent)` (the four corner bracket ticks in orange).
