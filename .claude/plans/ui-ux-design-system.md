# UI/UX Design System — Layout, Typography, Theming

Design specification for the Staff Paper Creator interface overhaul.

Status: approved 2026-08-05, not yet implemented.

## Goal

Replace ad-hoc styling with a semantic token system, introduce IBM Plex typography
on an 8pt grid, rework the application shell, and add a light/dark theme — while
meeting WCAG AA on every text pair and WCAG 1.4.11 on every control boundary.

Existing hues are preserved. Only lightness moves, and only where a measured
contrast ratio required it.

## Non-goals

- No change to rendering, staff fitting, preset storage, or the interaction state machine.
- No change to the information architecture: which control lives in which panel is unchanged.
- No TypeScript migration.
- No new runtime dependencies beyond self-hosted font packages.

## Baseline defects

Measured against the running app at commit `45d04bf`.

| Defect | Evidence | Impact |
| --- | --- | --- |
| `text-gray-400` on white is 2.54:1 | 48 occurrences | Fails WCAG 1.4.3 AA |
| White on `emerald-600` is 3.77:1 | Print button, `app.css` `.sidebar-action-button-primary` | Fails WCAG 1.4.3 AA |
| `border-gray-300` on white is 1.48:1 | 60 occurrences, every input | Fails WCAG 1.4.11 |
| Stepper hit targets are 24×24 | `StepperControl.vue:56` | Sits exactly on the WCAG 2.5.8 floor |
| Six `!important` font-size rules | `app.css:37-61` | Symptom of a missing type scale |
| Body text at 10px | `app.css:49-57` | Below comfortable reading size |
| Two competing close controls | `App.vue:138-150` overlaps `BaseSidebar.vue:9` | Visual collision |
| Print/Save unreachable when drawer closed | `App.vue:26-50` | Terminal action hidden |
| Zoom percentage never displayed | `App.vue:110-115` | Value hidden behind an icon |
| `paper-format-label` overlays the preview | `app.css:260-282` | Contaminates a WYSIWYG surface |
| `gray` and `slate` ramps mixed arbitrarily | Both used across 26 components | Inconsistent neutrals |
| No dark theme | 0 occurrences of `dark:` | Missing feature |

## Section 1 — Colour tokens

Defined once in `src/css/app.css` via Tailwind 4's `@theme`, which generates the
corresponding utilities automatically. Dark mode is a single override block keyed
on a `.dark` class, not a per-utility `dark:` variant.

### Light

| Token | Value | on `surface` | on `surface-muted` | on `surface-sunken` |
| --- | --- | --- | --- | --- |
| `text-strong` | `#0f172a` | 17.85 AAA | 16.77 AAA | 15.18 AAA |
| `text-body` | `#334155` | 10.35 AAA | 9.73 AAA | 8.81 AAA |
| `text-subtle` | `#475569` | 7.58 AAA | 7.12 AAA | 6.44 AA |
| `text-muted` | `#556376` | 6.12 AA | 5.75 AA | 5.20 AA |

| Token | Value | Note |
| --- | --- | --- |
| `surface` | `#ffffff` | Panels, inputs, drawer |
| `surface-muted` | `#f6f8fa` | Accordion headers, chips |
| `surface-sunken` | `#e9edf2` | Canvas backdrop |
| `border-hairline` | `#e2e8f0` | Dividers — decorative, exempt from 1.4.11 |
| `border-control` | `#7c8899` | Input outlines — 3.60 / 3.38 / 3.06, all ≥ 3:1 |
| `control` | `#e2e8f0` | Stepper / segmented button fill. `text-body` label on it is 8.40 AAA |
| `accent` | `#1d4ed8` | 6.70:1 as text and as button fill with white label |
| `success` | `#047857` | 5.48:1 with white label — replaces the failing `emerald-600` |
| `danger` | `#b91c1c` | 6.47:1 both directions |
| `warning` | `#92400e` | 7.09 on surface, 6.66 on muted, 6.03 on sunken |
| `neutral-solid` | `#1e293b` | Active mode tab, 14.63:1 with white label |

### Dark

| Token | Value | on `surface` | on `surface-muted` | on `surface-sunken` |
| --- | --- | --- | --- | --- |
| `text-strong` | `#f1f5f9` | 15.89 AAA | 14.53 AAA | 17.38 AAA |
| `text-body` | `#cbd5e1` | 11.73 AAA | 10.72 AAA | 12.82 AAA |
| `text-subtle` | `#aab6c6` | 8.47 AAA | 7.75 AAA | 9.26 AAA |
| `text-muted` | `#95a1b2` | 6.65 AA | 6.08 AA | 7.27 AAA |

| Token | Value | Note |
| --- | --- | --- |
| `surface` | `#171a21` | |
| `surface-muted` | `#1e222b` | |
| `surface-sunken` | `#0e1014` | |
| `border-hairline` | `#282d38` | Decorative |
| `border-control` | `#6e7686` | 3.81 / 3.49 / 4.17, all ≥ 3:1 |
| `control` | `#2a303b` | Stepper / segmented button fill. `text-body` label on it is 8.93 AAA |
| `accent` | `#7dabf8` text, `#2563eb` fill | 7.51 AAA as text; 5.17 AA with white label |
| `success` | `#34d399` text, `#047857` fill | 9.06 AAA as text; 5.48 AA with white label |
| `danger` | `#fca5a5` text, `#dc2626` fill | 9.17 AAA as text; fill is 3.61 vs surface with a 4.83 white label |
| `warning` | `#fcd34d` | 12.07 on surface, 11.04 on muted, 13.21 on sunken |
| `neutral-solid` | `#cbd5e1` | 12.82:1 with `#0e1014` label |

### Two-tier border rule

WCAG 1.4.11 applies to boundaries that are the *only* means of identifying a
control. It does not apply to purely decorative rules. Hence two tokens:

- `border-hairline` — section dividers, list separators. May stay light.
- `border-control` — input, select, stepper and button outlines. Must be ≥ 3:1
  against whichever surface it sits on.

Using `border-hairline` on a control is a defect. Using `border-control` on a
divider is merely heavy-handed.

### Filled controls must carry a border

The `control` fill is 1.23:1 against `surface` in light and 1.31:1 in dark —
far below 3:1. A stepper button therefore cannot be identified by its fill
alone, which is how `bg-gray-200` steppers behave today.

Every filled stepper and segmented button gets a 1px `border-control` outline in
addition to its fill. The border, not the fill, is what satisfies 1.4.11.

Solid buttons (`accent`, `success`, `danger`, `neutral-solid`) are exempt: their
fills exceed 3:1 against the surface on their own — 6.70 / 5.48 / 6.47 / 14.63
in light, 3.37 / 3.17 / 3.61 / 11.73 in dark.

This is why dark mode needs a *separate* danger fill. The light `#b91c1c` reads
at only 2.69:1 against the dark surface, so the dark theme lightens the fill to
`#dc2626` while keeping `#fca5a5` for danger text.

## Section 2 — Typography

Self-hosted through `@fontsource-variable/ibm-plex-sans` and
`@fontsource/ibm-plex-mono`, latin subset only, bundled by Vite into `dist/`.
No CDN request, so the app stays offline-capable and nothing blocks first paint.

| Step | Size / line-height | Family | Use |
| --- | --- | --- | --- |
| `2xs` | 11 / 16 | Mono | Unit suffixes (`px`, `sp`, `ln`), version |
| `xs` | 12 / 16 | Sans | Dense metadata, helper text |
| `sm` | 13 / 20 | Sans | Field labels — replaces the 10px `!important` rules |
| `base` | 14 / 20 | Sans | Body, dialogs |
| `lg` | 17 / 24 | Sans 600 | Accordion headings |
| `xl` | 22 / 28 | Sans 600 | Wordmark |

Weights: 400, 500, 600 only.

Every numeric field uses IBM Plex Mono with `font-variant-numeric: tabular-nums`.
This matters because the app is numeric throughout — margins, staff count,
spatium, system spacing, indentation — and proportional figures cause values to
shift horizontally while a stepper is held.

All six `!important` rules in `app.css:37-61` are deleted; the scale replaces them.

## Section 3 — Spacing

Base unit 8px. 4px is permitted only inside a control (icon-to-label gaps).
Values that are not multiples of 4 are defects.

| Context | Value |
| --- | --- |
| Accordion section rhythm | 24px |
| Field row rhythm | 8px |
| Accordion inner padding | 16px |
| Top bar height | 52px |
| Rail width | 48px |
| Drawer width | 440px (from 400px) |
| Stepper hit target | 28×28 (from 24×24) |
| Icon button hit target | 32×32 |

Raising the drawer to 440px absorbs most of the vertical growth caused by larger
type, so scroll depth increases by roughly 12% rather than 38%.

## Section 4 — Shell rework

```
┌──────────────────────────────────────────────────────────────────┐
│ TOP BAR  52px                                                     │
│ ⌸ Staff Paper Creator   A4 · Portrait · 12 staves                │
│                          [− 100% +]  ◑  Save  Print       ☰      │
├────┬────────────────────────────────────────┬────────────────────┤
│ A4 │  CANVAS (surface-sunken)               │ DRAWER 440px       │
│ A3 │                                        │ Config│Marg│Preset │
│ A5 │          ┌──────────────┐              │ ───────────────────│
│ B3 │          │ white paper  │              │ ▾ Page             │
│ B4 │          │              │              │ ▸ Staves           │
│ Ltr│          └──────────────┘              │ ▸ Brackets         │
│ 12 │                                        │ ▸ Instrument Names │
│v0.2│                                        │ debug · render     │
└────┴────────────────────────────────────────┴────────────────────┘
```

### Top bar (new)

A 52px band on `surface` with a `border-hairline` bottom edge, replacing the
64px header that currently holds only a chevron and an `<h1>`.

- Left: rail toggle, wordmark.
- Centre: live document summary (`A4 · Portrait · 12 staves`), relocated from the
  overlay that currently sits on top of the paper.
- Right: zoom stepper showing its value, theme toggle, Save preset, Print, drawer
  toggle.

### Changes and their justification

1. **Print and Save move to the top bar.** They currently live in the drawer
   header (`App.vue:26-50`) and vanish when the drawer closes. Print is the
   application's terminal action and must always be reachable.
2. **The duplicate close control is removed.** `App.vue:138-150` renders a
   floating button at `fixed right-3 top-2` that visually collides with the
   drawer's own header row. The top-bar toggle becomes the single affordance.
3. **Zoom shows its value.** Currently reachable only through an unlabelled `%`
   button in the drawer footer, with the percentage never displayed.
4. **The quick-format rail docks flush to the left edge**, full height, 48px
   wide, with the version at its foot. It presently floats as a vertically
   centred island anchored to nothing.
5. **`paper-format-label` is lifted off the paper.** It is `print-hidden` so it
   never prints, but it overlays a WYSIWYG print preview on screen.

Debug toggle and Canvas/SVG render mode move to a quiet drawer footer strip —
both are technical settings changed rarely.

The sidebar utility drawer (`App.vue:56-105`) is removed; its two contents
(zoom, render mode) are relocated as described.

## Section 5 — Theming

Three states: System, Light, Dark. Cycled from a top-bar control, persisted to
`localStorage` under `staff-paper-creator:theme`.

The resolved theme is applied by toggling a `.dark` class on `<html>` from a
small inline script in `src/index.html`, before Vue mounts, so no light frame is
painted before a dark preference resolves. When set to System, a
`matchMedia('(prefers-color-scheme: dark)')` listener keeps it in sync.

### The staff page stays white in both themes

It is a print preview. Inverting it would misrepresent the printed result.

This is enforced by construction, not by convention: `connectors.js:229-230`,
`:281` and `:329` set `#000000` literally rather than reading a CSS variable, so
theme changes cannot reach the engraving.

Dark mode incidentally improves the preview — paper-to-canvas separation rises
from 1.18:1 to 19.04:1.

### Consent

The theme preference requires no consent gate. `ConsentSettings.vue` defines
essential settings as those that "provide the app's requested functions"; a
theme preference stores no analytics and loads no tracker. The Matomo gate in
`analyticsConsent.js` is untouched.

## Section 6 — Migration

Roughly 400 colour utility occurrences across 26 components map through 14
tokens. The mapping is mechanical:

| From | To |
| --- | --- |
| `bg-white` | `bg-surface` |
| `bg-gray-50`, `bg-slate-50` | `bg-surface-muted` |
| `bg-gray-100` | `bg-surface-muted` |
| `text-gray-900`, `text-slate-900`, `text-gray-800` | `text-strong` |
| `text-gray-700`, `text-slate-700` | `text-body` |
| `text-gray-600`, `text-slate-600` | `text-subtle` |
| `text-gray-500`, `text-gray-400`, `text-slate-400` | `text-muted` |
| `border-gray-200`, `border-slate-200` | `border-hairline` |
| `border-gray-300`, `border-gray-400` | `border-control` |
| `bg-blue-600`, `bg-blue-700` | `bg-accent` |
| `text-blue-600`, `text-blue-700` | `text-accent` |
| `ring-blue-500` | `ring-accent` |
| `bg-gray-200`, `bg-gray-300` | `bg-control` (stepper button fill, see below) |
| `bg-slate-800`, `bg-gray-800` | `bg-neutral-solid` |
| `text-red-600`, `text-red-700` | `text-danger` |

Two tokens are applied by hand rather than by the table, because the same source
utility means different things in different places:

- **`surface-sunken`** is applied explicitly to the app root (`App.vue:2`), the
  canvas viewport, and `<body>` in `index.html`. All three use `bg-gray-50`
  today, which the table would otherwise map to `surface-muted`.
- **`control`** (`#e2e8f0` light / `#2a303b` dark) is the resting fill of stepper
  and segmented buttons, currently `bg-gray-200` with `bg-gray-300` on hover.
  Hover becomes a `color-mix()` darkening of the same token rather than a
  separate value.

Note that `text-gray-400` and `text-gray-500` both collapse onto `text-muted`.
This is deliberate: `text-gray-400` fails AA today, so the two tiers are not
worth preserving. Where the distinction carried real meaning (disabled state),
use opacity rather than a lighter colour.

The `gray` / `slate` split collapses onto a single ramp.

## Section 7 — Verification

1. `pnpm test` — 120 tests across 11 files. All exercise pure logic (geometry,
   staff metrics, presets, consent) and must be unaffected. Any failure means the
   refactor reached beyond presentation.
2. `pnpm build` — must succeed. The existing large-chunk warning is expected and
   non-fatal.
3. Contrast script committed as `scripts/check-contrast.mjs`, asserting every
   token pair in Section 1 and exiting non-zero on any regression.
4. Browser check of both themes at 1600px and 1024px viewport widths.
5. Print-to-PDF in both themes, compared — output must be byte-identical in
   appearance, proving the theme cannot reach the page.
6. Keyboard traversal of the top bar, rail, and drawer with visible focus rings
   at ≥ 3:1.

## Risks

| Risk | Mitigation |
| --- | --- |
| Mechanical replace hits a string that is not a class | Review each diff hunk; utilities appear only in `class`/`:class` bindings |
| Larger type overflows a fixed-height control | Grid audit at 1024px; steppers and sliders get explicit heights |
| Removing the utility drawer orphans its state | `activeSidebarUtilityDrawer` and its handlers are deleted with it |
| Font packages inflate the bundle | Latin subset, 3 weights, variable sans — verify `dist/` size after build |
| Dark mode flash on load | Pre-paint inline script in `index.html`, before the module script |
