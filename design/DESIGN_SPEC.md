# Covo — Design Handoff Spec

Premium redesign of the bulk / pooled car-buying app (formerly "CarPool";
"Pact" was dropped because the domain wasn't available). Visual language is
modeled on AckoDrive: dark headers/heroes, generous whitespace, a single
green brand accent, soft-shadowed rounded cards.

> **All numbers are illustrative placeholders** — prices, savings, buyer
> counts, EMI figures, stats. Replace with real data when wiring up.

---

## 1. Brand

- **Name:** Covo (working name — swap freely; alternatives considered: Junto, Fleetly).
- **Tagline:** "Buy together. Pay less."
- **Logo:** wordmark `Covo` + a 32px rounded-square mark with a green gradient
  and a `▶` glyph (use a proper play/convoy-style icon in production).
- **Mascot:** "Covi" — a cute green car-bot shown in a floating chat button
  (bottom-right, every page). See `screens/*.html` for the inline SVG.

---

## 2. Design tokens

### Color
| Token | Value | Use |
|---|---|---|
| `--bg` | `#FFFFFF` | page background (light sections) |
| `--surface` | `#F6F7F7` | subtle grey section / input fills |
| `--ink` | `#0B0B0C` | primary text, dark buttons |
| `--dark` | `#0A0A0B` | dark sections (header, hero, bands, footer) |
| `--dark-2` | `#141416` | cards on dark backgrounds |
| `--dark-line` | `#23242A` | borders on dark |
| `--muted` | `#5C6168` | secondary text on light |
| `--muted-dark` | `#9BA1A8` | secondary text on dark |
| `--line` | `#ECEDF0` / `#E2E4E8` | card borders / input borders |
| `--green` | `#0CAA5A` | **primary brand** — buttons, accents, savings |
| `--green-700` | `#0A7A44` | green text on light tint |
| `--green-bright` | `#2EDB82` | accents on dark backgrounds |
| `--green-tint` | `#E7F8EF` | green badge / section tint |
| `--purple` | `#7C3AED` | secondary accent — "Closing soon" badges, some links |
| `--purple-tint` | `#EDE9FE` | purple badge background |

Dark hero/section glow: `radial-gradient(closest-side, rgba(12,170,90,.20), transparent)`.

### Typography
- **Family:** `Plus Jakarta Sans` (Google Fonts), weights 400/500/600/700/800.
  Fallback `system-ui, sans-serif`. (AckoDrive uses a rounder geometric sans;
  Jakarta is a close, freely available stand-in — swap for Gilroy/Satoshi/etc.
  if licensed.)
- **Scale (desktop):** h1 hero 58px/800/-0.03em · section h2 40–42px/800/-0.02em ·
  card h3 19–22px/800 · body 15–19px · labels 12–13px/700 · pills 13px/700.
- Headings use tight letter-spacing (-0.02 to -0.03em) and weight 800.

### Radii
- Cards 22–24px · inner tiles/inputs 12–16px · buttons **pill (999px)** ·
  image/gallery boxes 16–18px · chips/pills 999px.

### Shadow
- Card: `0 2px 8px rgba(11,11,12,.03), 0 18px 40px rgba(11,11,12,.05)`
- Green button glow (optional): `0 10px 24px rgba(12,170,90,.28)`
- Floating / FAB: `0 12px 30px rgba(12,170,90,.35)`

### Spacing
- Page gutter 40px · max content width 1240px (`.wrap`).
- Section vertical padding 72–88px · card padding 22–34px · grid gap 20–24px.

---

## 3. Components

- **Buttons** (pill): `.btn-green` (primary brand, white text) ·
  `.btn-dark` (ink bg, white) · `.btn-white` (white bg, ink — used on dark) ·
  `.btn-outline` (white bg, grey border) · `.btn-outline-light` (transparent,
  grey border, for dark backgrounds).
- **Cards:** white, 1px `--line` border, 22–24px radius, card shadow.
- **Pills/badges:** green-tint, purple-tint, or white w/ shadow (over images).
- **Progress bar:** 9–11px track `#ECEDF0`, fill
  `linear-gradient(90deg,#0CAA5A,#22C55E)`, pill ends. Used for pool progress
  (e.g. "8 of 10 joined — 80%").
- **Car illustration:** inline SVG sedan silhouette (`currentColor` body so it
  tints per card; green on light, bright-green on dark). Placeholder for real
  car photography.
- **Nav (dark):** logo + city selector ("Delhi NCR ▼") | centered links
  (Browse cars · Active pools · News · FAQs) | dark search pill + white
  "Login / Signup" button + round **profile avatar → Dashboard**.
- **Footer (dark):** logo + blurb + socials | Company / Explore / Legal link
  columns | fine print (independent aggregator disclaimer + placeholder note).
- **FAB mascot:** fixed bottom-right; "Ask Covi 👋" white pill + dark circle
  with the Covi SVG and a green ring.

---

## 4. Interactions

- **City selector:** clicking "Delhi NCR" opens a **"Select your city" modal** —
  dark top (title, search, "Use current location") + white "Popular cities"
  grid. Delhi is selectable; all others show a **"Coming soon"** badge and are
  disabled.
- **Search:** clicking the header search pill opens a dropdown of **recommended
  pools** (cars with % full) — not articles. Click-away closes it.
- **EMI calculator** (car detail): sliders for loan amount, down payment,
  interest rate, and a tenure segmented control (12/24/36/48/60/84). Live EMI,
  total interest and total payable. Formula: `EMI = P·r·(1+r)^n / ((1+r)^n − 1)`
  where `r = annualRate/1200`, `n = months`, `P = loan amount`. Currency in
  Indian grouping (`₹1,23,456`).
- **Pledge form** (modal): Full name, Phone (+91), **Pincode**, Email
  (optional), City, and **buying month**.
  - **Month rule:** pledging is allowed for the **next 6 months starting from
    the month after the current one** — the current month is never selectable.
    In the mockup these are hardcoded Nov '26–Apr '27 (built on Oct '26);
    **generate dynamically in production** (`[1..6].map(i => currentMonth + i)`).
- **Schedule a callback** (modal): name, phone, preferred time (Morning /
  Afternoon / Evening).
- **Auth:** OTP-based, no passwords. Signup collects full name + email + phone →
  "Get OTP" → 6-digit code step → continues to dashboard. "Login / Signup"
  everywhere routes to this page.
- **Dashboard ↔ Browse:** header profile avatar (marketing pages) → Dashboard;
  Dashboard has a "Browse cars" button + sidebar item → Browse. Two-way loop.
- **FAQ accordions:** present on Home, Browse, Car detail (per-car). First item
  expanded; rest collapsed (wire toggle on click).

> **Removed:** "Express delivery" filter/badge — not a feature of this product.

---

## 5. Screens (see `screens/`)

1. **home.html** — dark nav + hero (featured pool card), 3 feature cards, dark
   "How it works", active pools grid, dark stats band, news/guides, dark FAQ,
   dark CTA, footer. City modal + search dropdown + mascot.
2. **browse.html** — dark nav, page header with **top filter bar** (Body type,
   Budget, Fuel, Transmission, Seating, Sort) + body-type chips, pool-card
   grid, FAQ, footer, mascot.
3. **car-detail.html** — dark nav + section tabs, gallery + specs, "How this
   pool works", **EMI calculator**, "The Covo promise", per-car FAQs, similar
   pools, sticky **pledge panel** (Pledge + Schedule-a-callback), pledge &
   callback modals, mascot.
4. **signup.html** — split card: dark brand panel + OTP signup form (name /
   email / phone → 6-digit OTP), mascot.
5. **dashboard.html** — dark nav (avatar + Browse button), sidebar, summary
   stat cards, "My pledges" with live progress, recommended pools, "Need a
   hand?" (Covi) card, mascot.

---

## 6. Production notes / TODO when implementing

- Replace inline car SVGs with real car photography (CDN or your asset
  pipeline).
- Replace all placeholder figures with live data (pools, prices, savings, EMI
  inputs, stats).
- Generate the pledge month window dynamically (never allow the current month).
- Validate pincode (6 digits) and phone; wire OTP to your auth provider.
- Only Delhi NCR is live; keep other cities disabled ("Coming soon") until launch.
- Swap the Jakarta font for your licensed brand face if you have one.
- Make the FAB mascot open a real chat/support panel.
- The green `#0CAA5A` is the single brand accent — keep it consistent; use the
  dark `#0A0A0B` for structure and `#7C3AED` sparingly for secondary badges.
