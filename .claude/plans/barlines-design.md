# Barlines — Design

Date: 2026-08-11
Status: Approved for planning
Scope: Spec 1 of 3. Brackets and tempo markings are separate documents.

## Goal

Give the user control over barlines:

1. Pick a barline style from an icon row — single, double, or final.
2. Divide each staff into a chosen number of measures.
3. Decide per group whether that group gets barlines at all.

## What already works — do not rebuild

Checked in the code before writing this. All of the following is correct today
and must be preserved:

- The **left barline always runs the full height** of the system, top staff to
  bottom staff (`App.vue:3221-3224`). This is intended and stays.
- **"Groups only"** means barlines appear only where a group exists. A staff in
  no group gets nothing. To get a barline on a lone Timpani staff, the user
  creates a one-staff group. This reading is correct and stays — but see the
  behaviour change below, which removes an inconsistency in how it is applied
  today.
- `drawContinuousGroupBarlines` (`App.vue:303-337`) already merges overlapping
  vertical stretches, so nested and adjacent groups collapse into one line
  correctly. Reuse it.
- **System indentation is already adjustable** (`SidebarConfigPanel.vue:96-141`):
  an auto-indent toggle plus separate sliders for the first system and later
  systems. Nothing in this work touches indentation.
- Barlines are drawn by hand, not by VexFlow. This is deliberate: a VexFlow
  `Barline` can only cross its own staff and cannot span the gap to the next
  staff. `App.vue:3037` switches VexFlow's own left barline off for this reason.

## Groups-only semantics — behaviour change

Today, when the right barline is on with "Groups only" selected and **no group
exists at all**, the app quietly falls back to drawing a full-height line
(`App.vue:3228-3230`). That fallback is removed. Three changes together:

### Remove the fallback

The deciding argument is not consistency, it is a concrete bad behaviour:
**the fallback makes adding a first bracket delete barlines.**

```
No brackets, Groups only:        After adding a bracket over staves 1-2:

│ Fl.                            ┌ │ Fl.
│ Ob.                            └ │ Ob.
│ Vln.                               Vln.    <- barline gone
│ Vc.                                Vc.     <- barline gone
```

The user did something additive and lost something unrelated. A setting whose
meaning changes depending on whether a list happens to be empty cannot be
reasoned about. Remove it.

### Change the default span mode to `FULL_SCORE`

`rightBarlineSpanMode` currently defaults to `GROUPS_ONLY` (`App.vue:571`) and
the right barline defaults to off. So the most common first action in a staff
paper app — plain lined paper, no brackets, tick "Right barline" — produces
nothing at all once the fallback is gone.

The default flips for one reason: **asymmetry of failure.** Wrong-but-visible
(barlines drawn everywhere, obviously adjustable) is recoverable. Wrong-and-
invisible (nothing drawn, no explanation) reads as a broken app. Someone
building an orchestral score will find the dropdown; someone making lined paper
may simply conclude the app does not work.

This affects only new sheets and any saved preset that never stored a span mode.
Presets that stored one explicitly are unaffected — the loader validates the
stored value and keeps it.

### Explain the empty state

When "Groups only" is selected and no group spans barlines, show one line of
text under the dropdown:

> No bracket is set to span barlines, so none will be drawn. Choose Full score, or tick "Barlines span this group" on a bracket.

This is the change that makes the strict behaviour defensible rather than merely
correct. It turns "nothing happened" into a statement of the rule plus the two
ways forward, which teaches the model instead of hiding it.

## Changes

### 1. Barline style

A new icon row lets the user pick the style of the **right barline**:

| Style | Drawing |
| --- | --- |
| `SINGLE` | one stroke, 1.5px — current behaviour, stays the default |
| `DOUBLE` | two thin strokes, 1.5px each, 4px apart |
| `FINAL` | thin stroke then thick stroke; thin 1.5px, thick 4.5px, 4px apart, thick on the outside |

The **outermost stroke is centred on the same x a single barline uses**, and the
extra stroke is added to its left. This means switching style never moves the
line a single barline would have drawn, so existing output is untouched when the
default `SINGLE` is in effect.

Plus one toggle: **final barline at end of score**. When on, the last system of
the last page uses `FINAL` regardless of the chosen style. This is the common
case for finished paper and is why `FINAL` earns its place.

The left barline stays `SINGLE`. It functions as the system's left edge, and a
double or final line there is not something notation does. Measure barlines
also stay `SINGLE` — see below.

### 2. Measures

Measures are set **per system**, not per staff. Every staff in a system shares
the same width, so the bar lines land at the same x on all of them.

When a system's count is N, the app draws N−1 evenly spaced vertical lines
across it:

```
x_i = staffLeftX + staffWidth * i / N        for i = 1 … N-1
```

These follow the **same grouping rule as the right barline**. With "Groups only"
selected, an ungrouped staff gets no measure lines, consistent with how the
right barline already behaves.

#### How the user sets the count

Two pieces of state:

- `measureSpreadTotal` — the number typed into "Spread evenly over the whole
  score". `0` means measures are off entirely.
- `measureOverrides` — a sparse map `{ [systemIndex]: count }` holding only the
  systems the user edited by hand.

A system's effective count is:

```js
measureOverrides[i] ?? spreadShare(i)
```

That single rule is what makes hand edits survive a re-spread without any
special-casing.

**"Spread evenly" is a button, not a persistent mode.** It computes counts and
stops. The distribution:

- `free` = systems with no override
- `remaining` = `measureSpreadTotal` − sum of overrides on systems that exist
- each free system gets `floor(remaining / free.length)`, and the first
  `remaining % free.length` of them get one extra

So 22 measures over 5 free systems gives 5, 5, 4, 4, 4.

**Re-pressing the button when overrides exist** opens a dialog with three
choices:

| Choice | Effect |
| --- | --- |
| Cancel | nothing changes |
| Keep my overrides | overridden systems keep their counts; the rest split what remains |
| Reset everything | `measureOverrides` cleared, total split evenly over all systems |

If no overrides exist, the button acts immediately with no dialog.

#### Rules for the awkward cases

- The panel always displays the **actual total** — the sum of every system's
  effective count. If overrides exceed `measureSpreadTotal`, the user sees the
  real number rather than the app inventing a correction. Free systems with
  nothing left to allocate get `0`, meaning no measure lines on those systems.
- If the system count drops, overrides for systems that no longer exist are
  **kept in state but ignored**. Restoring the systems restores the edits.
  Discarding them on a temporary page-count change would destroy user work.
- Per-system override inputs are clamped to `0 … 64`.

**Measure barlines use the same style as the closing bar.** An earlier version of
this spec hard-coded them to `SINGLE`, reasoning that evenly spaced lines give no
way to say *which* measure carries a double bar. That reasoning only holds for
`DOUBLE` and `FINAL`, which are sectional. It is plainly wrong for `TICK` and
`INVISIBLE`, which are uniform styles: picking them and still seeing full-height
lines on every measure is simply a bug, and that is exactly how it was reported.

One style therefore governs every barline in the score. Per-measure styling — a
double bar at one chosen measure — remains out of scope.

The label is "Barline style", not "Right barline style", and the picker shows
whenever the right barline **or** measures are switched on. Measure dividers draw
even with the right barline off, so the style must be reachable then.

Known and accepted: the first system's measures come out slightly narrower than
later systems', because "Violin I" indents further than "Vln. I". The user can
already even this out with the existing indentation sliders.

### 3. Per-group barline control

One new property on each group: **`spansBarline`** (true/false).

This replaces the hard-coded `ACCOLADE_CONNECTOR_TYPES` set at `App.vue:301`,
which currently decides that only bracket and brace groups get barlines.

Default, chosen so that every existing preset renders identically:

```js
spansBarline: group.spansBarline
  ?? (group.connectorType === 'BRACKET' || group.connectorType === 'BRACE')
```

- Switch it **off** on a bracket group → that group gets no barline.
- Switch it **on** for a single- or double-line group → it gets barlines.

One property, both requested behaviours.

### 4. Reusable icon picker

The existing bracket type row (`BracketsSidebar.vue:33-54`) is an inline radio
group rendering a text character at `text-3xl`, laid out with a hard-coded
`grid-cols-4`. Extract it into `src/components/IconPickerRow.vue`:

```
props:  modelValue, options: [{ value, label, icon, tooltip }]
emits:  update:modelValue
```

The barline style row uses it immediately. The brackets spec reuses it when that
row grows.

Icons come from a constants module as inline SVG markup, rendered with `v-html`.
The values are local compile-time constants, never user input, so this carries no
injection risk. SVG rather than text characters because there is no usable
character for a final barline, and a row mixing text and SVG looks inconsistent.

The column count must be a prop, not the hard-coded `grid-cols-4` the current row
uses — the barline row has three icons, and the bracket row grows past four in
the next spec.

The existing bracket row keeps its text characters for now; converting it to SVG
belongs to the brackets spec, so this spec does not disturb it.

### 5. Move the code out of `App.vue`

`App.vue` is 3,994 lines. The barline logic sits inline in the middle of the
render loop. Move it to a new `src/utils/barlines.js`, matching how
`staffGapUtils.js` and `staveModifiers.js` are already split out and tested.

```js
export const BARLINE_STYLES        // SINGLE | DOUBLE | FINAL
export const getFullScoreSpan(staffPositions)
export const getGroupBarlineSpans(groups, staffPositions)
export const getBarlineSpans(spanMode, groups, staffPositions)
export const getMeasureBarlineXs(staffLeftX, staffWidth, measureCount)
export const spreadMeasures(total, systemCount, overrides)   // -> count per system
export const getSystemMeasureCount(systemIndex, spreadResult, overrides)
export const drawBarline(ctx, x, spans, { style, lineWidth, color })
```

"Span" here means the vertical stretch a barline covers — a `{ top, bottom }`
pair in page coordinates.

The first five are plain functions of their inputs and need no canvas, so they
are directly unit-testable. `drawBarline` keeps the merge-and-stroke behaviour
that `drawContinuousGroupBarlines` has today, with style handling added.

## Data model

Three additions, all backward-compatible.

| Where | Field | Default | Reason for that default |
| --- | --- | --- | --- |
| `normalizeGroupDefinition` (`App.vue:2296`) | `spansBarline` | derived from connector type | Reproduces today's output for every saved preset |
| App state | `rightBarlineStyle` | `SINGLE` | Current behaviour |
| App state | `finalBarlineAtEndOfScore` | `false` | New feature, off by default |
| App state | `measureSpreadTotal` | `0` | New feature, off by default |
| App state | `measureOverrides` | `{}` | New feature; sparse, keyed by system index |
| App state | `rightBarlineSpanMode` | **changes** `GROUPS_ONLY` → `FULL_SCORE` | See the behaviour-change section: prefer a visible wrong default over an invisible one |

Persistence hooks into the existing layout object (`App.vue:2395-2397` writes,
`2488-2493` reads). The read path already uses `??`, so older saved presets that
lack these keys fall back to the defaults above and render unchanged.

IndexedDB schema version does not change — these are new keys inside an existing
stored object, not a new store.

## Rendering

Replace the inline block at `App.vue:3210-3247` with calls into the new module.

Order per system:

1. Compute spans once: `getBarlineSpans(spanMode, systemGroups, staffPositions)`.
2. Left barline — `getFullScoreSpan(...)`, always `SINGLE`, if `showLeftBarline`.
3. Measure barlines — resolve this system's count with
   `getSystemMeasureCount(systemIndex, spreadResult, measureOverrides)`, then draw
   at each x from `getMeasureBarlineXs(...)`, always `SINGLE`. The spread is
   computed once per render, not once per system.
4. Right barline — style is `FINAL` when `finalBarlineAtEndOfScore` is on and
   this is the last system of the last page, otherwise `rightBarlineStyle`.

Also delete the unreachable fallback branch beside the left barline calculation,
so the code states plainly that the left barline is always full height.

Determining "last system of the last page": the render loop already knows
`pagePlan.pageIndex`, `pagePlan.startSystemIndex` and `pagePlan.systemCount`, and
iterates `pageRenderPlans.value`. The check is the last local system index on the
last page plan.

## UI

All in the barline block of `SidebarConfigPanel.vue:262-274`.

```
Left barline           [toggle]
Right barline          [toggle]
  Barline span         [Groups only | Full score]
  ⚠ No bracket is set to span barlines, so none will be drawn.
    Choose Full score, or tick "Barlines span this group" on a bracket.        (only when relevant)
  Style                [ │ ] [ ‖ ] [ ▌]  IconPickerRow
  Final bar at end     [toggle]

Measures
  Spread evenly        [number]  [Spread]
  actual total: 20
  Sys 1  [ 2 ]  ← edited
  Sys 2  [ 5 ]
  Sys 3  [ 5 ]
  ...
```

The per-system list appears only when `measureSpreadTotal > 0`. It shows one row
per system that currently exists, marking rows that carry an override so the
user can see which of their edits the "Keep my overrides" choice will preserve.

Two things the existing UI cannot do as-is:

- The span dropdown is hidden unless the right barline is on
  (`v-if="showRightBarline"`). Measure barlines use the same setting, so it must
  show when either the right barline or measures are on. Its label changes from
  "Right barline span" to "Barline span" to match.
- `ConfirmModal.vue` renders exactly Cancel plus **one** action button
  (`ConfirmModal.vue:11-27`). The re-spread dialog needs three: Cancel, Keep,
  Reset. Either add an optional second action to `ConfirmModal`, or build a small
  dedicated modal on `BaseModal`. Adding a second action to `ConfirmModal` is
  preferred — it keeps one dialog component and the prop is optional, so no
  existing caller changes.

## Testing

New `src/utils/barlines.spec.js`, following the existing `src/utils/*.spec.js`
pattern:

- `getBarlineSpans` — full score; groups only; a group with `spansBarline: false`
  excluded; no groups at all; ungrouped staff produces no span in groups-only mode.
- Merging — two adjacent groups produce one span; a nested group does not produce
  a duplicate.
- `getMeasureBarlineXs` — returns empty for 0 and 1; returns N−1 evenly spaced
  positions for N = 2 and N = 4; positions stay inside the staff width.
- `spreadMeasures` — 20 over 5 systems gives 4 each; 22 over 5 gives 5,5,4,4,4;
  with an override of 2 on system 1, 20 over 5 gives 2,5,5,4,4; overrides summing
  above the total leave free systems at 0 and never go negative; a total of 0
  yields all zeros; overrides pointing at systems beyond the current count are
  ignored without being dropped from state.
- `drawBarline` — called with a recording stub context; asserts stroke count and
  x positions per style, and that the outer edge of `DOUBLE` and `FINAL` lands at
  the same x as `SINGLE`.

Then `pnpm test` and `pnpm build`, per the project guide. Rendering changes also
need a browser check, and printed output must be verified — barlines are part of
the printed result, which the guide treats as critical behaviour.

## Out of scope

Named here so they are not silently dropped:

- Repeat barlines (start, end, both). Dots must be hand-drawn against each staff's
  line spacing and drawn only on staves, never in the gaps between them. Larger
  than the other three styles combined; deferred by decision.
- Per-measure barline styles.
- Barline style on the left barline or on measure barlines.
- Converting the bracket icon row to SVG — brackets spec.
- Anything to do with brackets or tempo markings.
