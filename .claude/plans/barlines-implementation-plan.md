# Barlines Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give the user barline styles (single/double/final), a measures-per-system setting with even spreading and per-system overrides, and per-group control over which groups get barlines.

**Architecture:** All barline geometry moves out of the 3,994-line `App.vue` into a new `src/utils/barlines.js` of plain functions, unit-tested without a canvas. `App.vue` keeps only the render-loop wiring. Sidebar controls reach state through the existing `provide`/`inject` context, not props.

**Tech Stack:** Vue 3 Composition API, Vite 8, VexFlow 5, Tailwind CSS 4, Vitest 4 with `happy-dom`, plain JavaScript. Package manager is **pnpm** — never npm.

**Spec:** `.claude/plans/barlines-design.md`

---

## Before You Start

Read `AGENTS.md` and `Knowledgebase.md`. Key points for this work:

- Use `pnpm`, never `npm`. Do not create `package-lock.json`.
- `pnpm test` runs Vitest once; `pnpm build` must pass before finishing.
- Barlines are drawn **by hand** onto the render context, not with VexFlow's
  `Barline` class. A VexFlow barline can only cross its own staff and cannot span
  the gap to the next staff. `App.vue` line ~3037 switches VexFlow's own left
  barline off for exactly this reason. Do not "simplify" this to `setBegBarType`.
- The app renders to **both** Canvas and SVG. The default is SVG. Never call
  Canvas-only context methods directly — go through the helpers in
  `src/utils/renderContext.js`.
- `SidebarConfigPanel.vue` uses the Options API with `useSidebarPanelContext()`,
  not `<script setup>`. Match the file you are editing rather than the general
  project convention.

### ⚠️ Deliberate behaviour changes — decided, do not re-litigate

Three related changes to how "Groups only" behaves. All three were agreed. They
must ship **together** — any one alone makes the app worse than it is today.

1. **The empty-group fallback is removed.** Today, right barline on + "Groups
   only" + no groups at all falls back to a full-height line
   (`App.vue:3228-3230`). Gone. Reason: the fallback means adding your *first*
   bracket silently deletes barlines from every staff outside it. An additive
   action must not remove unrelated things.

2. **The default span mode flips to `FULL_SCORE`** (Task 5). Without this,
   change 1 makes the most common first action in a staff paper app — plain
   sheet, no brackets, tick "Right barline" — draw nothing at all. Prefer a
   wrong default that is visible over one that is invisible.

3. **An empty-state hint appears** (Task 9) when "Groups only" is selected and
   no group spans barlines. This is what makes the strict rule teachable rather
   than mysterious.

Record all three in `CHANGELOG.md` under `## [Unreleased]` (Task 12).

---

## File Structure

| File | Responsibility |
| --- | --- |
| `src/utils/barlines.js` | **New.** Styles, span maths, measure maths, spread algorithm, drawing. No Vue, no app state. |
| `src/utils/barlines.spec.js` | **New.** Unit tests for the above. |
| `src/components/IconPickerRow.vue` | **New.** Reusable icon radio row. Reused by the brackets spec later. |
| `src/utils/barlineIcons.js` | **New.** Inline SVG markup constants for the three styles. |
| `src/components/ConfirmModal.vue` | Gains an optional second action button. |
| `src/App.vue` | State, persistence, render-loop wiring. Inline barline logic removed. |
| `src/components/SidebarConfigPanel.vue` | Style picker, final-bar toggle, measures panel, spread dialog. |
| `src/components/BracketsSidebar.vue` | Per-group `spansBarline` checkbox. |
| `CHANGELOG.md` | Unreleased entry. |

---

## Task 1: Span maths in a new module

**Files:**
- Create: `src/utils/barlines.js`
- Test: `src/utils/barlines.spec.js`

- [ ] **Step 1: Write the failing tests**

Create `src/utils/barlines.spec.js`:

```js
import { describe, expect, it } from 'vitest'
import {
  BARLINE_SPAN_MODES,
  getBarlineSpans,
  getFullScoreSpan,
  getGroupBarlineSpans,
  mergeSpans,
} from './barlines.js'

const positions = [
  { staveTop: 0, staveBottom: 40 },
  { staveTop: 60, staveBottom: 100 },
  { staveTop: 120, staveBottom: 160 },
  { staveTop: 180, staveBottom: 220 },
]

const group = (startStaffIndex, endStaffIndex, spansBarline = true) => ({
  startStaffIndex,
  endStaffIndex,
  spansBarline,
})

describe('getFullScoreSpan', () => {
  it('spans the top of the first staff to the bottom of the last', () => {
    expect(getFullScoreSpan(positions)).toEqual({ top: 0, bottom: 220 })
  })

  it('returns null when there are no staves', () => {
    expect(getFullScoreSpan([])).toBeNull()
  })
})

describe('getGroupBarlineSpans', () => {
  it('returns one span per group that spans barlines', () => {
    expect(getGroupBarlineSpans([group(0, 1), group(2, 3)], positions)).toEqual([
      { top: 0, bottom: 100 },
      { top: 120, bottom: 220 },
    ])
  })

  it('skips groups with spansBarline false', () => {
    expect(getGroupBarlineSpans([group(0, 1, false), group(2, 3)], positions)).toEqual([
      { top: 120, bottom: 220 },
    ])
  })

  it('skips groups pointing at staves that do not exist', () => {
    expect(getGroupBarlineSpans([group(0, 9)], positions)).toEqual([])
  })
})

describe('mergeSpans', () => {
  it('merges overlapping spans into one', () => {
    expect(mergeSpans([{ top: 0, bottom: 100 }, { top: 60, bottom: 220 }])).toEqual([
      { top: 0, bottom: 220 },
    ])
  })

  it('keeps separate spans apart', () => {
    expect(mergeSpans([{ top: 120, bottom: 220 }, { top: 0, bottom: 100 }])).toEqual([
      { top: 0, bottom: 100 },
      { top: 120, bottom: 220 },
    ])
  })
})

describe('getBarlineSpans', () => {
  it('returns a single full-height span in full-score mode', () => {
    expect(getBarlineSpans(BARLINE_SPAN_MODES.FULL_SCORE, [], positions)).toEqual([
      { top: 0, bottom: 220 },
    ])
  })

  it('returns nothing in groups-only mode when no group spans barlines', () => {
    expect(getBarlineSpans(BARLINE_SPAN_MODES.GROUPS_ONLY, [], positions)).toEqual([])
  })

  it('returns merged group spans in groups-only mode', () => {
    const groups = [group(0, 1), group(1, 2)]
    expect(getBarlineSpans(BARLINE_SPAN_MODES.GROUPS_ONLY, groups, positions)).toEqual([
      { top: 0, bottom: 160 },
    ])
  })
})
```

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `pnpm vitest run src/utils/barlines.spec.js`
Expected: FAIL — cannot resolve `./barlines.js`.

- [ ] **Step 3: Write the implementation**

Create `src/utils/barlines.js`:

```js
export const BARLINE_SPAN_MODES = Object.freeze({
  GROUPS_ONLY: 'groups-only',
  FULL_SCORE: 'full-score',
})

export const mergeSpans = (spans = []) => {
  const sorted = [...spans].sort((a, b) => a.top - b.top)
  const merged = []

  for (const span of sorted) {
    const last = merged[merged.length - 1]

    if (!last || span.top > last.bottom) {
      merged.push({ ...span })
      continue
    }

    last.bottom = Math.max(last.bottom, span.bottom)
  }

  return merged
}

export const getFullScoreSpan = (staffPositions = []) => {
  const topPosition = staffPositions[0]
  const bottomPosition = staffPositions[staffPositions.length - 1]

  if (!topPosition || !bottomPosition) return null

  return { top: topPosition.staveTop, bottom: bottomPosition.staveBottom }
}

export const getGroupBarlineSpans = (groups = [], staffPositions = []) =>
  groups
    .filter((group) => group?.spansBarline === true)
    .map((group) => {
      const topPosition = staffPositions[group.startStaffIndex]
      const bottomPosition = staffPositions[group.endStaffIndex]

      if (!topPosition || !bottomPosition) return null

      return { top: topPosition.staveTop, bottom: bottomPosition.staveBottom }
    })
    .filter(Boolean)

export const getBarlineSpans = (spanMode, groups = [], staffPositions = []) => {
  if (spanMode === BARLINE_SPAN_MODES.FULL_SCORE) {
    const span = getFullScoreSpan(staffPositions)
    return span ? [span] : []
  }

  return mergeSpans(getGroupBarlineSpans(groups, staffPositions))
}
```

- [ ] **Step 4: Run the tests and confirm they pass**

Run: `pnpm vitest run src/utils/barlines.spec.js`
Expected: PASS, 9 tests.

- [ ] **Step 5: Commit**

```bash
git add src/utils/barlines.js src/utils/barlines.spec.js
git commit -m "feat: add barline span helpers"
```

---

## Task 2: Measure maths

**Files:**
- Modify: `src/utils/barlines.js`
- Test: `src/utils/barlines.spec.js`

- [ ] **Step 1: Write the failing tests**

Append to `src/utils/barlines.spec.js` (add the two names to the existing import):

```js
describe('getMeasureBarlineXs', () => {
  it('returns nothing for fewer than two measures', () => {
    expect(getMeasureBarlineXs(100, 400, 0)).toEqual([])
    expect(getMeasureBarlineXs(100, 400, 1)).toEqual([])
  })

  it('returns one divider for two measures', () => {
    expect(getMeasureBarlineXs(100, 400, 2)).toEqual([300])
  })

  it('returns evenly spaced dividers inside the staff', () => {
    expect(getMeasureBarlineXs(100, 400, 4)).toEqual([200, 300, 400])
  })

  it('returns nothing when the staff has no width', () => {
    expect(getMeasureBarlineXs(100, 0, 4)).toEqual([])
  })
})

describe('spreadMeasures', () => {
  it('divides evenly when the total divides cleanly', () => {
    expect(spreadMeasures(20, 5, {})).toEqual([4, 4, 4, 4, 4])
  })

  it('gives the remainder to the earlier systems', () => {
    expect(spreadMeasures(22, 5, {})).toEqual([5, 5, 4, 4, 4])
  })

  it('keeps overrides and splits what remains', () => {
    expect(spreadMeasures(20, 5, { 0: 2 })).toEqual([2, 5, 5, 4, 4])
  })

  it('never goes negative when overrides exceed the total', () => {
    expect(spreadMeasures(4, 3, { 0: 10 })).toEqual([10, 0, 0])
  })

  it('ignores overrides for systems that no longer exist', () => {
    expect(spreadMeasures(8, 2, { 5: 3 })).toEqual([4, 4])
  })

  it('returns all zeros when the total is zero', () => {
    expect(spreadMeasures(0, 3, {})).toEqual([0, 0, 0])
  })

  it('returns an empty list when there are no systems', () => {
    expect(spreadMeasures(10, 0, {})).toEqual([])
  })
})
```

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `pnpm vitest run src/utils/barlines.spec.js`
Expected: FAIL — `getMeasureBarlineXs is not a function`.

- [ ] **Step 3: Write the implementation**

Append to `src/utils/barlines.js`:

```js
export const getMeasureBarlineXs = (staffLeftX, staffWidth, measureCount) => {
  const count = Math.trunc(Number(measureCount))
  const width = Number(staffWidth)
  const left = Number(staffLeftX)

  if (!Number.isFinite(count) || count < 2) return []
  if (!Number.isFinite(width) || width <= 0) return []
  if (!Number.isFinite(left)) return []

  const positions = []

  for (let index = 1; index < count; index += 1) {
    positions.push(left + (width * index) / count)
  }

  return positions
}

// Overrides are sparse and keyed by system index. Systems without an override
// share whatever the total leaves over, earlier systems taking the remainder.
export const spreadMeasures = (total, systemCount, overrides = {}) => {
  const count = Math.max(0, Math.trunc(Number(systemCount)) || 0)
  const counts = new Array(count).fill(0)

  if (count === 0) return counts

  const freeIndexes = []
  let overrideSum = 0

  for (let index = 0; index < count; index += 1) {
    const override = Number(overrides?.[index])

    if (Number.isFinite(override)) {
      counts[index] = Math.max(0, Math.trunc(override))
      overrideSum += counts[index]
      continue
    }

    freeIndexes.push(index)
  }

  if (freeIndexes.length === 0) return counts

  const requested = Math.max(0, Math.trunc(Number(total)) || 0)
  const remaining = Math.max(0, requested - overrideSum)
  const base = Math.floor(remaining / freeIndexes.length)
  const extra = remaining % freeIndexes.length

  freeIndexes.forEach((systemIndex, position) => {
    counts[systemIndex] = base + (position < extra ? 1 : 0)
  })

  return counts
}
```

- [ ] **Step 4: Run the tests and confirm they pass**

Run: `pnpm vitest run src/utils/barlines.spec.js`
Expected: PASS, 20 tests.

- [ ] **Step 5: Commit**

```bash
git add src/utils/barlines.js src/utils/barlines.spec.js
git commit -m "feat: add measure spread and divider helpers"
```

---

## Task 3: Drawing with styles

**Files:**
- Modify: `src/utils/barlines.js`
- Test: `src/utils/barlines.spec.js`

`drawBarline` replaces `drawContinuousGroupBarlines` from `App.vue:303-337`. It
keeps the same merge-and-stroke behaviour and adds style support.

**Geometry rule:** the outermost stroke is centred on the x that a single
barline uses, and extra strokes are added to its left. So `SINGLE` renders byte
for byte as it does today.

- [ ] **Step 1: Write the failing tests**

Append to `src/utils/barlines.spec.js` (add `BARLINE_STYLES` and `drawBarline` to the import):

```js
const createStubContext = () => {
  const calls = { moveTo: [], lineTo: [], lineWidths: [], strokes: 0 }

  return {
    calls,
    save() {},
    restore() {},
    beginPath() {},
    stroke() { calls.strokes += 1 },
    moveTo(x, y) { calls.moveTo.push([x, y]) },
    lineTo(x, y) { calls.lineTo.push([x, y]) },
    setLineWidth(width) { calls.lineWidths.push(width) },
    setStrokeStyle() {},
    setLineCap() {},
  }
}

describe('drawBarline', () => {
  const spans = [{ top: 0, bottom: 100 }]

  it('draws one stroke for a single barline, centred on x', () => {
    const ctx = createStubContext()
    drawBarline(ctx, 200, spans, { style: BARLINE_STYLES.SINGLE })

    expect(ctx.calls.moveTo).toEqual([[200, 0]])
    expect(ctx.calls.lineTo).toEqual([[200, 100]])
    expect(ctx.calls.lineWidths).toEqual([1.5])
  })

  it('draws two thin strokes for a double barline', () => {
    const ctx = createStubContext()
    drawBarline(ctx, 200, spans, { style: BARLINE_STYLES.DOUBLE })

    expect(ctx.calls.moveTo).toEqual([[196, 0], [200, 0]])
    expect(ctx.calls.lineWidths).toEqual([1.5, 1.5])
  })

  it('draws thin then thick for a final barline, thick on the outside', () => {
    const ctx = createStubContext()
    drawBarline(ctx, 200, spans, { style: BARLINE_STYLES.FINAL })

    expect(ctx.calls.moveTo).toEqual([[194, 0], [200, 0]])
    expect(ctx.calls.lineWidths).toEqual([1.5, 4.5])
  })

  it('merges overlapping spans before drawing', () => {
    const ctx = createStubContext()
    drawBarline(ctx, 200, [{ top: 0, bottom: 100 }, { top: 60, bottom: 220 }], {
      style: BARLINE_STYLES.SINGLE,
    })

    expect(ctx.calls.moveTo).toEqual([[200, 0]])
    expect(ctx.calls.lineTo).toEqual([[200, 220]])
  })

  it('draws nothing when there are no spans', () => {
    const ctx = createStubContext()
    drawBarline(ctx, 200, [], { style: BARLINE_STYLES.SINGLE })

    expect(ctx.calls.strokes).toBe(0)
  })
})
```

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `pnpm vitest run src/utils/barlines.spec.js`
Expected: FAIL — `drawBarline is not a function`.

- [ ] **Step 3: Write the implementation**

Append to `src/utils/barlines.js`, and add this import at the top of the file:

```js
import {
  setRenderContextLineCap,
  setRenderContextLineWidth,
  setRenderContextStrokeStyle,
} from './renderContext.js'
```

```js
export const BARLINE_STYLES = Object.freeze({
  SINGLE: 'single',
  DOUBLE: 'double',
  FINAL: 'final',
})

const THIN_WIDTH = 1.5
const THICK_WIDTH = 4.5

// Each stroke is { dx, width }. dx is measured from the barline's x, and the
// outermost stroke always sits at dx 0 so switching style never moves the line
// a single barline would have drawn.
const STYLE_STROKES = Object.freeze({
  [BARLINE_STYLES.SINGLE]: [{ dx: 0, width: THIN_WIDTH }],
  [BARLINE_STYLES.DOUBLE]: [
    { dx: -4, width: THIN_WIDTH },
    { dx: 0, width: THIN_WIDTH },
  ],
  [BARLINE_STYLES.FINAL]: [
    { dx: -6, width: THIN_WIDTH },
    { dx: 0, width: THICK_WIDTH },
  ],
})

export const drawBarline = (ctx, x, spans = [], { style = BARLINE_STYLES.SINGLE, color = '#000000' } = {}) => {
  if (!ctx) return

  const merged = mergeSpans(spans)
  if (merged.length === 0) return

  const strokes = STYLE_STROKES[style] || STYLE_STROKES[BARLINE_STYLES.SINGLE]

  ctx.save()
  setRenderContextStrokeStyle(ctx, color)
  setRenderContextLineCap(ctx, 'butt')

  for (const stroke of strokes) {
    setRenderContextLineWidth(ctx, stroke.width)

    for (const span of merged) {
      ctx.beginPath()
      ctx.moveTo(x + stroke.dx, span.top)
      ctx.lineTo(x + stroke.dx, span.bottom)
      ctx.stroke()
    }
  }

  ctx.restore()
}
```

- [ ] **Step 4: Run the tests and confirm they pass**

Run: `pnpm vitest run src/utils/barlines.spec.js`
Expected: PASS, 25 tests.

- [ ] **Step 5: Commit**

```bash
git add src/utils/barlines.js src/utils/barlines.spec.js
git commit -m "feat: add barline drawing with single, double and final styles"
```

---

## Task 4: Per-group `spansBarline`

**Files:**
- Modify: `src/App.vue` — `normalizeGroupDefinition`, around line 2296
- Test: `src/utils/barlines.spec.js`

`normalizeGroupDefinition` lives in `App.vue` and is not exported, so it cannot
be unit-tested directly. Put the default rule in `barlines.js` where it can be
tested, and call it from `App.vue`.

- [ ] **Step 1: Write the failing test**

Append to `src/utils/barlines.spec.js` (add `resolveGroupSpansBarline` to the import):

```js
describe('resolveGroupSpansBarline', () => {
  it('defaults to true for bracket and brace groups', () => {
    expect(resolveGroupSpansBarline({ connectorType: 'BRACKET' })).toBe(true)
    expect(resolveGroupSpansBarline({ connectorType: 'BRACE' })).toBe(true)
  })

  it('defaults to false for single and double line groups', () => {
    expect(resolveGroupSpansBarline({ connectorType: 'SINGLE' })).toBe(false)
    expect(resolveGroupSpansBarline({ connectorType: 'DOUBLE' })).toBe(false)
  })

  it('respects an explicit value over the default', () => {
    expect(resolveGroupSpansBarline({ connectorType: 'BRACKET', spansBarline: false })).toBe(false)
    expect(resolveGroupSpansBarline({ connectorType: 'SINGLE', spansBarline: true })).toBe(true)
  })
})
```

- [ ] **Step 2: Run the test and confirm it fails**

Run: `pnpm vitest run src/utils/barlines.spec.js`
Expected: FAIL — `resolveGroupSpansBarline is not a function`.

- [ ] **Step 3: Write the implementation**

Append to `src/utils/barlines.js`:

```js
const BARLINE_SPANNING_CONNECTOR_TYPES = new Set(['BRACKET', 'BRACE'])

// Defaulting from connector type reproduces the behaviour of the old
// ACCOLADE_CONNECTOR_TYPES set, so saved presets render unchanged.
export const resolveGroupSpansBarline = (group = {}) => {
  if (typeof group.spansBarline === 'boolean') return group.spansBarline

  return BARLINE_SPANNING_CONNECTOR_TYPES.has(group.connectorType)
}
```

- [ ] **Step 4: Run the test and confirm it passes**

Run: `pnpm vitest run src/utils/barlines.spec.js`
Expected: PASS, 28 tests.

- [ ] **Step 5: Wire it into `normalizeGroupDefinition`**

In `src/App.vue`, add `resolveGroupSpansBarline` to the import from
`./utils/barlines.js`, then inside the object returned by
`normalizeGroupDefinition` (near `invisible: group.invisible === true,`) add:

```js
    spansBarline: resolveGroupSpansBarline(group),
```

- [ ] **Step 6: Run the whole suite**

Run: `pnpm test`
Expected: PASS, no regressions.

- [ ] **Step 7: Commit**

```bash
git add src/utils/barlines.js src/utils/barlines.spec.js src/App.vue
git commit -m "feat: add per-group spansBarline with type-derived default"
```

---

## Task 5: App state and persistence

**Files:**
- Modify: `src/App.vue`

No visible change yet — this only adds state and makes it survive a save/load.

- [ ] **Step 1: Move the span-mode constant into the module**

`RIGHT_BARLINE_SPAN_MODES` is defined at `App.vue:565-568` and used at lines
571, 2491, 3226 and in the `provide` block at 3855, plus
`SidebarConfigPanel.vue:270-271`.

Delete the local definition and import the shared one instead. Add to the
existing `./utils/barlines.js` import:

```js
import {
  BARLINE_SPAN_MODES,
  BARLINE_STYLES,
  drawBarline,
  getBarlineSpans,
  getFullScoreSpan,
  getMeasureBarlineXs,
  resolveGroupSpansBarline,
  spreadMeasures,
} from './utils/barlines.js'
```

Replace every `RIGHT_BARLINE_SPAN_MODES` with `BARLINE_SPAN_MODES`, including
the key in the `provide` object and both usages in `SidebarConfigPanel.vue`.

- [ ] **Step 2: Flip the default span mode and add the new refs**

Change the existing default (behaviour change 2 from the top of this plan):

```js
// Was BARLINE_SPAN_MODES.GROUPS_ONLY. A groups-only default draws nothing on a
// bracket-free sheet, which reads as a broken toggle. Prefer a visible default.
const rightBarlineSpanMode = ref(BARLINE_SPAN_MODES.FULL_SCORE)
```

Then add beside it:

```js
const rightBarlineStyle = ref(BARLINE_STYLES.SINGLE)
const finalBarlineAtEndOfScore = ref(false)
const measureSpreadTotal = ref(0)
const measureOverrides = ref({})
```

Presets that stored a span mode explicitly are unaffected — the loader at
`App.vue:2491-2493` validates the stored value and only falls back to the ref
default when the key is missing.

- [ ] **Step 3: Add a total-system-count computed**

Place it after `pageRenderPlans` is defined:

```js
const totalSystemCount = computed(() => {
  const plans = pageRenderPlans.value
  const lastPlan = plans[plans.length - 1]

  return lastPlan ? lastPlan.startSystemIndex + lastPlan.systemCount : 0
})

const measureCountsPerSystem = computed(() =>
  spreadMeasures(measureSpreadTotal.value, totalSystemCount.value, measureOverrides.value)
)

const actualMeasureTotal = computed(() =>
  measureCountsPerSystem.value.reduce((sum, count) => sum + count, 0)
)
```

- [ ] **Step 4: Persist them**

In the `layout:` block (around line 2397, after `rightBarlineSpanMode`):

```js
    rightBarlineStyle: rightBarlineStyle.value,
    finalBarlineAtEndOfScore: finalBarlineAtEndOfScore.value,
    measureSpreadTotal: measureSpreadTotal.value,
    measureOverrides: cloneValue(measureOverrides.value),
```

In the loader (around line 2493, after the `rightBarlineSpanMode` assignment):

```js
  rightBarlineStyle.value = Object.values(BARLINE_STYLES).includes(layout.rightBarlineStyle)
    ? layout.rightBarlineStyle
    : rightBarlineStyle.value
  finalBarlineAtEndOfScore.value = layout.finalBarlineAtEndOfScore ?? finalBarlineAtEndOfScore.value
  measureSpreadTotal.value = Number.isFinite(Number(layout.measureSpreadTotal))
    ? Math.max(0, Math.trunc(Number(layout.measureSpreadTotal)))
    : measureSpreadTotal.value
  measureOverrides.value = layout.measureOverrides && typeof layout.measureOverrides === 'object'
    ? { ...layout.measureOverrides }
    : {}
```

The IndexedDB schema version does **not** change — presets are stored whole under
an `id` keyPath, so new keys inside the stored object need no migration.

- [ ] **Step 5: Add them to the re-render watcher**

This is easy to miss and the canvas will not update without it. In the big
`watch([...])` starting at line 3695, alongside `rightBarlineSpanMode`:

```js
    rightBarlineStyle,
    finalBarlineAtEndOfScore,
    measureSpreadTotal,
    measureOverrides,
```

`measureOverrides` is a ref holding an object. Replacing it wholesale (never
mutating in place) keeps the watcher firing without needing `deep: true`. Every
mutation in Task 10 must therefore assign a new object.

- [ ] **Step 6: Expose them to the sidebar**

Add to the `provide(sidebarPanelContextKey, { ... })` object, keeping it
alphabetical as the existing block is:

```js
  BARLINE_STYLES,
  actualMeasureTotal,
  finalBarlineAtEndOfScore,
  measureCountsPerSystem,
  measureOverrides,
  measureSpreadTotal,
  rightBarlineStyle,
  totalSystemCount,
```

- [ ] **Step 7: Verify nothing broke**

Run: `pnpm test && pnpm build`
Expected: both PASS. Rendering is unchanged so far.

- [ ] **Step 8: Commit**

```bash
git add src/App.vue src/components/SidebarConfigPanel.vue
git commit -m "feat: add barline style and measure state with persistence"
```

---

## Task 6: Rewire the render loop

**Files:**
- Modify: `src/App.vue` — delete lines ~301-365 and rewrite the block at ~3210-3247

⚠️ Re-read the behaviour-change warning at the top of this plan before starting.

- [ ] **Step 1: Delete the superseded helpers**

Remove from `App.vue`: `ACCOLADE_CONNECTOR_TYPES`, `drawContinuousGroupBarlines`,
`getFullScoreInterval`, and `getAccoladeIntervals`. All four are replaced by
`barlines.js`.

Keep `getContinuousLeftBarlineX` — it is still the left barline's x.

- [ ] **Step 2: Replace the drawing block**

Replace the whole `if (showLeftBarline.value || showRightBarline.value) { ... }`
block with:

```js
    const measureCounts = measureCountsPerSystem.value
    const isLastPage = pagePlan.pageIndex === pagePlans.length - 1

    for (let sysIdx = 0; sysIdx < allStaffPositions.length; sysIdx += 1) {
      const systemIndex = pagePlan.startSystemIndex + sysIdx
      const systemGroups = getSystemGroupsForIndex(systemIndex)
      const staffPositions = allStaffPositions[sysIdx] || []
      const systemLayout = systemLayouts[sysIdx]

      if (staffPositions.length === 0 || !systemLayout) continue

      const leftX = getContinuousLeftBarlineX(
        systemLayout.renderedStaffLeftX ?? systemLayout.effectiveMarginLeft
      )
      const staffWidth = systemLayout.effectiveStaffWidth
      const rightX = leftX + staffWidth

      // The left barline always runs the full height of the system.
      if (showLeftBarline.value) {
        const fullScoreSpan = getFullScoreSpan(staffPositions)
        if (fullScoreSpan) {
          drawBarline(overlayContext, leftX, [fullScoreSpan], {
            style: BARLINE_STYLES.SINGLE,
          })
        }
      }

      const spans = getBarlineSpans(rightBarlineSpanMode.value, systemGroups, staffPositions)

      // Measure dividers follow the same grouping rule as the right barline.
      const measureCount = measureCounts[systemIndex] ?? 0
      for (const measureX of getMeasureBarlineXs(leftX, staffWidth, measureCount)) {
        drawBarline(overlayContext, measureX, spans, { style: BARLINE_STYLES.SINGLE })
      }

      if (showRightBarline.value) {
        const isLastSystem = isLastPage && sysIdx === allStaffPositions.length - 1
        const style = finalBarlineAtEndOfScore.value && isLastSystem
          ? BARLINE_STYLES.FINAL
          : rightBarlineStyle.value

        drawBarline(overlayContext, rightX, spans, { style })
      }
    }
```

Note the guard change: the old block was wrapped in
`if (showLeftBarline.value || showRightBarline.value)`. Measure dividers must
draw even when both barlines are off, so the loop now runs unconditionally.

- [ ] **Step 3: Verify**

Run: `pnpm test && pnpm build`
Expected: both PASS.

- [ ] **Step 4: Check in the browser**

Run `pnpm dev`, open `http://localhost:5173`, and confirm against `main`:

- Default sheet renders identically.
- A preset with brackets and both barlines on renders identically.
- Toggling "Right barline span" between Groups only and Full score still works.
- Switching between Canvas and SVG render modes gives the same result.

- [ ] **Step 5: Commit**

```bash
git add src/App.vue
git commit -m "refactor: draw barlines through the shared barlines module"
```

---

## Task 7: Reusable icon picker

**Files:**
- Create: `src/components/IconPickerRow.vue`
- Create: `src/utils/barlineIcons.js`

The existing bracket row (`BracketsSidebar.vue:33-54`) hard-codes `grid-cols-4`.
The new component takes the column count as a prop so the brackets spec can reuse
it with seven or eight icons.

- [ ] **Step 1: Create the icon constants**

Create `src/utils/barlineIcons.js`. These are compile-time constants, never user
input, so rendering them with `v-html` carries no injection risk.

```js
// Inline SVG so the row can show shapes no text character provides.
// viewBox is 24x24; strokes are drawn as filled rects for crisp edges.
const wrap = (inner) =>
  `<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">${inner}</svg>`

export const BARLINE_STYLE_ICONS = Object.freeze({
  single: wrap('<rect x="11" y="3" width="2" height="18" fill="currentColor"/>'),
  double: wrap(
    '<rect x="8" y="3" width="2" height="18" fill="currentColor"/>' +
    '<rect x="14" y="3" width="2" height="18" fill="currentColor"/>'
  ),
  final: wrap(
    '<rect x="8" y="3" width="2" height="18" fill="currentColor"/>' +
    '<rect x="13" y="3" width="4" height="18" fill="currentColor"/>'
  ),
})
```

- [ ] **Step 2: Create the component**

Create `src/components/IconPickerRow.vue`:

```vue
<template>
  <div class="grid gap-2" :style="{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }">
    <label
      v-for="option in options"
      :key="option.value"
      class="flex h-12 items-center justify-center rounded-lg border cursor-pointer transition-colors text-text-body"
      :class="[
        modelValue === option.value
          ? 'bg-surface-muted ring-2 ring-accent border-accent'
          : 'hover:border-accent border-border-hairline'
      ]"
      v-tooltip="option.tooltip || option.label"
    >
      <input
        type="radio"
        :value="option.value"
        :checked="modelValue === option.value"
        class="sr-only"
        @change="$emit('update:modelValue', option.value)"
      />
      <span v-if="option.icon" v-html="option.icon"></span>
      <span v-else class="text-3xl">{{ option.text }}</span>
      <span class="sr-only">{{ option.label }}</span>
    </label>
  </div>
</template>

<script setup>
defineProps({
  modelValue: {
    type: [String, Number, null],
    default: null,
  },
  options: {
    type: Array,
    required: true,
  },
  columns: {
    type: Number,
    default: 4,
  },
})

defineEmits(['update:modelValue'])
</script>
```

The visually hidden `<span class="sr-only">{{ option.label }}</span>` gives each
radio an accessible name — the SVG alone would leave it unlabelled for screen
readers.

`v-tooltip` needs no import — it is registered app-wide in `src/main.js:15` via
`app.directive('tooltip', tooltipDirective)`.

- [ ] **Step 3: Verify**

Run: `pnpm build`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add src/components/IconPickerRow.vue src/utils/barlineIcons.js
git commit -m "feat: add reusable icon picker row"
```

---

## Task 8: Second action on ConfirmModal

**Files:**
- Modify: `src/components/ConfirmModal.vue`

The re-spread dialog needs Cancel, Keep and Reset. `ConfirmModal` currently
renders Cancel plus one action. Add an **optional** second action so no existing
caller changes.

- [ ] **Step 1: Add the prop and button**

In the footer, before the existing confirm button:

```vue
      <button
        v-if="secondaryLabel"
        type="button"
        class="rounded-md border border-border-control px-4 py-2 text-sm text-text-body transition-colors hover:bg-surface-muted"
        @click="$emit('secondary')"
      >
        {{ secondaryLabel }}
      </button>
```

Add to `defineProps`:

```js
  secondaryLabel: {
    type: String,
    default: '',
  },
```

Add `'secondary'` to `defineEmits`.

- [ ] **Step 2: Verify existing callers still work**

Run: `grep -rn "ConfirmModal" src --include="*.vue"` and open each caller.
Expected: none pass `secondaryLabel`, so none render the new button.

Run: `pnpm test && pnpm build`
Expected: both PASS.

- [ ] **Step 3: Commit**

```bash
git add src/components/ConfirmModal.vue
git commit -m "feat: allow an optional second action on ConfirmModal"
```

---

## Task 9: Barline style controls and the empty-state hint

**Files:**
- Modify: `src/App.vue` — `hasBarlineSpanningGroup` computed, added to `provide`
- Modify: `src/components/SidebarConfigPanel.vue` — the barline block at ~262-274

- [ ] **Step 1: Add the empty-state computed in `App.vue`**

Behaviour change 3 from the top of this plan. `groups` is already a computed of
the selected system's groups (`App.vue:974`), so this is a one-liner:

```js
const hasBarlineSpanningGroup = computed(() =>
  groups.value.some((group) => resolveGroupSpansBarline(group))
)
```

Add `hasBarlineSpanningGroup` to the `provide` object.

- [ ] **Step 2: Register the new component**

Add `IconPickerRow` to the imports and to the `components` object in the
`defineComponent` call. This file uses the Options API, not `<script setup>` —
match it.

- [ ] **Step 3: Add a computed for the style options**

`setup()` returns `useSidebarPanelContext()`. Wrap it so the options list is
available without polluting `App.vue`:

```js
  setup() {
    const context = useSidebarPanelContext()

    const barlineStyleOptions = [
      { value: 'single', label: 'Single barline', icon: BARLINE_STYLE_ICONS.single },
      { value: 'double', label: 'Double barline', icon: BARLINE_STYLE_ICONS.double },
      { value: 'final', label: 'Final barline', icon: BARLINE_STYLE_ICONS.final },
    ]

    return { ...context, barlineStyleOptions }
  },
```

Import `BARLINE_STYLE_ICONS` from `../utils/barlineIcons.js`.

- [ ] **Step 4: Replace the barline block**

```vue
      <div class="flex flex-col gap-2">
        <SidebarToggleRow v-model="showLeftBarline" label="Left barline" />
        <SidebarToggleRow v-model="showRightBarline" label="Right barline" />

        <div v-if="showRightBarline || measureSpreadTotal > 0" class="flex items-center gap-2">
          <span class="w-1/3 text-xs text-text-subtle">Barline span</span>
          <select
            v-model="rightBarlineSpanMode"
            class="w-2/3 rounded border border-border-control bg-surface px-2 py-1 text-sm text-text-body focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <option :value="BARLINE_SPAN_MODES.GROUPS_ONLY">Groups only</option>
            <option :value="BARLINE_SPAN_MODES.FULL_SCORE">Full score</option>
          </select>
        </div>

        <p
          v-if="(showRightBarline || measureSpreadTotal > 0)
            && rightBarlineSpanMode === BARLINE_SPAN_MODES.GROUPS_ONLY
            && !hasBarlineSpanningGroup"
          class="text-[11px] leading-tight text-text-muted"
        >
          No bracket is set to span barlines, so none will be drawn. Choose Full score, or tick "Barlines span this group" on a bracket.
        </p>

        <div v-if="showRightBarline" class="flex flex-col gap-2">
          <span class="text-xs text-text-subtle">Right barline style</span>
          <IconPickerRow
            v-model="rightBarlineStyle"
            :options="barlineStyleOptions"
            :columns="3"
          />
          <SidebarToggleRow
            v-model="finalBarlineAtEndOfScore"
            label="Final bar at end of score"
          />
        </div>
      </div>
```

- [ ] **Step 5: Check it in the browser**

Run `pnpm dev`. Confirm:

- Three icons appear and selecting one redraws the right barline.
- "Final bar at end of score" puts a thin+thick bar on the last system of the
  last page only. Test with 2 pages and 2 systems per page.
- The span dropdown still appears when the right barline is on.

Then verify all three behaviour changes together, on a sheet with no brackets:

- A brand-new sheet defaults to **Full score**, so ticking "Right barline" draws
  a line immediately. No dead toggle.
- Switching to **Groups only** makes the line disappear **and** shows the hint
  text naming both ways forward.
- Adding a bracket over some staves makes the hint disappear and draws barlines
  for that group only. Staves outside it correctly have none.
- Removing the bracket brings the hint back.

- [ ] **Step 6: Commit**

```bash
git add src/App.vue src/components/SidebarConfigPanel.vue
git commit -m "feat: add barline style picker, final-bar toggle and empty-state hint"
```

---

## Task 10: Measures panel and spread dialog

**Files:**
- Modify: `src/App.vue` — spread actions
- Modify: `src/components/SidebarConfigPanel.vue` — the measures UI

- [ ] **Step 1: Add the actions in `App.vue`**

```js
const measureSpreadDialogOpen = ref(false)

const hasMeasureOverrides = computed(() => Object.keys(measureOverrides.value).length > 0)

const applyMeasureSpread = ({ keepOverrides }) => {
  if (!keepOverrides) measureOverrides.value = {}
  measureSpreadDialogOpen.value = false
}

const requestMeasureSpread = () => {
  if (!hasMeasureOverrides.value) {
    applyMeasureSpread({ keepOverrides: false })
    return
  }

  measureSpreadDialogOpen.value = true
}

const setMeasureOverride = (systemIndex, value) => {
  const next = { ...measureOverrides.value }
  const parsed = Number(value)

  if (!Number.isFinite(parsed) || value === '' || value === null) {
    delete next[systemIndex]
  } else {
    next[systemIndex] = Math.max(0, Math.min(64, Math.trunc(parsed)))
  }

  // Assign a new object so the render watcher fires without deep watching.
  measureOverrides.value = next
}

const clearMeasureOverride = (systemIndex) => setMeasureOverride(systemIndex, null)
```

Because the spread is a computed derived from `measureSpreadTotal` and
`measureOverrides`, "spread evenly" needs no stored result — clearing or keeping
the overrides is the entire action. Add all five names to the `provide` object.

- [ ] **Step 2: Add the UI**

Below the barline block in `SidebarConfigPanel.vue`:

```vue
      <div class="flex flex-col gap-2">
        <div class="flex items-center gap-2">
          <span class="w-1/3 text-xs text-text-subtle">Spread evenly</span>
          <input
            v-model.number="measureSpreadTotal"
            type="number"
            min="0"
            max="512"
            step="1"
            class="w-20 rounded border border-border-control bg-surface px-2 py-1 text-sm text-center text-text-body"
          />
          <button
            type="button"
            class="rounded border border-border-control px-2 py-1 text-xs text-text-body hover:bg-surface-muted"
            @click="requestMeasureSpread"
          >
            Spread
          </button>
        </div>

        <template v-if="measureSpreadTotal > 0">
          <p class="text-[11px] text-text-muted">
            Actual total: {{ actualMeasureTotal }} over {{ totalSystemCount }} system(s)
          </p>

          <div
            v-for="(count, systemIndex) in measureCountsPerSystem"
            :key="systemIndex"
            class="flex items-center gap-2"
          >
            <span class="w-1/3 text-xs text-text-subtle">System {{ systemIndex + 1 }}</span>
            <input
              :value="count"
              type="number"
              min="0"
              max="64"
              step="1"
              class="w-20 rounded border border-border-control bg-surface px-2 py-1 text-sm text-center text-text-body"
              @change="setMeasureOverride(systemIndex, $event.target.value)"
            />
            <button
              v-if="measureOverrides[systemIndex] !== undefined"
              type="button"
              class="text-[11px] text-accent hover:underline"
              @click="clearMeasureOverride(systemIndex)"
            >
              edited — reset
            </button>
          </div>
        </template>
      </div>

      <ConfirmModal
        :is-open="measureSpreadDialogOpen"
        title="Spread measures again"
        message="Some systems have measure counts you set by hand. Keep them and share the rest, or reset everything and spread the total evenly?"
        secondary-label="Keep my overrides"
        confirm-label="Reset everything"
        @close="measureSpreadDialogOpen = false"
        @secondary="applyMeasureSpread({ keepOverrides: true })"
        @confirm="applyMeasureSpread({ keepOverrides: false })"
      />
```

Register `ConfirmModal` in the `components` object.

- [ ] **Step 3: Check it in the browser**

Run `pnpm dev`. With 2 pages and 2 systems per page (4 systems total):

- Set the total to 20, press Spread → every system shows 4 bars.
- Set the total to 22, press Spread → 6, 6, 5, 5.
- Override system 1 to 2, press Spread, choose **Keep my overrides** → system 1
  stays 2 and the rest share the remainder.
- Press Spread, choose **Reset everything** → all systems equal again.
- Set the total to 0 → all measure lines disappear.
- With "Groups only" selected, an unbracketed staff shows no measure lines.
- Reduce to 1 system per page, then raise it back → the override returns.

- [ ] **Step 4: Commit**

```bash
git add src/App.vue src/components/SidebarConfigPanel.vue
git commit -m "feat: add measure spreading with per-system overrides"
```

---

## Task 11: Per-group barline checkbox

**Files:**
- Modify: `src/components/BracketsSidebar.vue`

⚠️ **Follow the existing update pattern exactly.** `handleUpdateGroup` in
`App.vue:1009-1015` takes a **whole group object** and replaces the matching
group with `{ ...updatedGroup }`. It is not a patch merge. Emitting a partial
object such as `{ groupId, spansBarline }` would wipe every other field on the
group. Every helper in `BracketsSidebar.vue` therefore mutates the group first
and then emits it whole — see `updateGroupName` at line 661.

- [ ] **Step 1: Add the helper**

Beside the other `updateGroup*` helpers in `BracketsSidebar.vue`:

```js
const updateGroupSpansBarline = (group, spansBarline) => {
  group.spansBarline = spansBarline
  emit('update-group', group)
}
```

- [ ] **Step 2: Add the control**

Inside each group's settings block, near the existing X offset row:

```vue
            <div class="mt-2 flex items-center gap-2">
              <label class="flex items-center gap-1.5 cursor-pointer text-xs text-text-subtle">
                <input
                  type="checkbox"
                  :checked="group.spansBarline !== false"
                  class="w-3.5 h-3.5 rounded border-border-control text-accent focus:ring-accent"
                  @change="updateGroupSpansBarline(group, $event.target.checked)"
                />
                Barlines span this group
              </label>
            </div>
```

- [ ] **Step 3: Check it in the browser**

- Uncheck it on a bracket group → that group's barlines disappear, other groups
  keep theirs.
- Create a SINGLE-line group and check the box → it gains barlines.
- Save as a preset, reload, and confirm the setting survives.

- [ ] **Step 4: Commit**

```bash
git add src/components/BracketsSidebar.vue src/App.vue
git commit -m "feat: let each group opt in or out of barlines"
```

---

## Task 12: Final verification

- [ ] **Step 1: Full test suite**

Run: `pnpm test`
Expected: PASS. Measured baseline before this work was **314 tests in 16 files**;
expect **343 in 17** once `barlines.spec.js` lands. (The "120 tests in 11 files"
figure in `AGENTS.md` is stale — correct it in Step 5.)

- [ ] **Step 2: Production build**

Run: `pnpm build`
Expected: PASS. A large-chunk warning is pre-existing and not a failure.

- [ ] **Step 3: Print check — treat as critical**

`AGENTS.md` calls printed staff paper critical behaviour. In the browser, print
to PDF and confirm:

- Measure lines and barline styles appear in the PDF, not just on screen.
- The final barline lands on the last system of the last page.
- Output matches between Canvas and SVG render modes.

- [ ] **Step 4: Regression check against `main`**

With a stock default sheet and with a bracket-heavy built-in preset, compare
against `main`. The only differences should be from settings you deliberately
changed. Pay particular attention to the behaviour change flagged at the top of
this plan.

- [ ] **Step 5: Update the docs**

- `CHANGELOG.md` — add entries under `## [Unreleased]`. Cover all three
  groups-only behaviour changes explicitly: the removed empty-group fallback,
  the span-mode default flipping to Full score, and the new empty-state hint.
  Users upgrading need to know why a bracket-free sheet now behaves differently.
- `FEATURES.md` — mark the barline work complete.
- `Knowledgebase.md` — add a short section on `barlines.js`: why barlines are
  hand-drawn rather than VexFlow `Barline` modifiers, and the rule that the
  outermost stroke sits on the single-barline x.

- [ ] **Step 6: Commit**

```bash
git add CHANGELOG.md FEATURES.md Knowledgebase.md
git commit -m "docs: record barline styles, measures and per-group barlines"
```

---

## Out of Scope

Deliberately excluded — do not add these:

- Repeat barlines. Dots must be hand-drawn against each staff's line spacing and
  drawn only on staves, never in the gaps between them.
- Per-measure barline styles.
- Styles on the left barline or on measure dividers.
- Converting the bracket icon row to SVG — that belongs to the brackets spec,
  which reuses `IconPickerRow`.
- Anything to do with brackets or tempo markings.
