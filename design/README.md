# Covo design handoff

A portable handoff of the Covo redesign (5 screens), meant to be rebuilt into
your existing app with Claude Code.

## What's in here

```
design/
├── DESIGN_SPEC.md        # brand, tokens, components, interactions, per-screen notes
├── README.md             # this file
└── screens/
    ├── home.html         # standalone, renders in any browser
    ├── browse.html
    ├── car-detail.html
    ├── signup.html
    └── dashboard.html
```

The `screens/*.html` files are **plain, self-contained HTML + CSS** (Plus Jakarta
Sans from Google Fonts, light vanilla JS for the interactions). Open any of them
directly in a browser to see the intended design and behavior. They are
**reference**, not the final app — Claude Code should port them into your stack.

## How to use with Claude Code

1. Drop this `design/` folder into the root of your repo.
2. Open Claude Code in the repo and give it a prompt like:

   > Read `design/DESIGN_SPEC.md` and the files in `design/screens/`. These are
   > the approved redesign for our car-pooling app. Rebuild them in our stack
   > (Next.js / React + [your styling: CSS Modules / Tailwind / styled-
   > components]), reusing our existing components and data layer. Start with
   > the homepage, then browse, car detail, signup, and dashboard. Keep the
   > design tokens, layout, and interactions from the spec; wire the
   > placeholders to our real data.

3. Review per screen. Suggested order: tokens/theme first (set up the color +
   type variables from the spec), then shared nav/footer/mascot, then each page.

## Important when porting

- **All data shown is placeholder.** Don't hardcode the demo numbers.
- **Pledge months:** allow only the next 6 months starting *after* the current
  month — generate dynamically, never allow the current month.
- **Express delivery is intentionally absent** — don't add it back.
- Only **Delhi NCR** is live; other cities stay "Coming soon".
- Replace the inline car SVGs with real car images.
- Auth is **OTP-based** (no passwords).

See `DESIGN_SPEC.md` for the full token set, component list, and interaction
details.
