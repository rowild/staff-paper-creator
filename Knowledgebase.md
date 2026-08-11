# VexFlow Knowledge Base

## Sidebar Architecture (v0.2.5)

The sidebar is no longer a single ad hoc stack of controls. It now uses a stable shell:

- fixed header for document actions
- fixed tab bar for mode switching
- scrollable content body
- fixed footer for utility drawers

The right configuration drawer and the left Quick Presets drawer both start closed. On mobile, the right drawer uses at most 80% of the viewport width. Its footer contains the zoom and render utilities plus the **Cookies** link that reopens privacy settings. The Quick Presets drawer is a separate narrow, icon-first control strip for orientation, paper size, and stave count.

The mode content is split into dedicated components:

- `src/components/SidebarConfigPanel.vue`
- `src/components/SidebarMarginaliaPanel.vue`
- `src/components/SidebarPresetsPanel.vue`

`src/components/SidebarPanelContent.vue` is now just the mode switch. Shared state is injected through:

- `src/composables/sidebarPanelContext.js`

The main reason for this split is not only file size reduction. It also keeps each sidebar screen testable and allows repeated UI structures to be centralized without pushing everything back into `App.vue`.

### Reusable Sidebar UI Pieces

The sidebar now relies on a set of small focused building blocks:

- `SidebarAccordionSection.vue`
- `SidebarFieldRow.vue`
- `SidebarToggleRow.vue`
- `StepperControl.vue`
- `VerticalSliderControl.vue`
- `DirectionalMarginControl.vue`
- `AxisOffsetRow.vue`
- `StaffSymbolsPanel.vue`
- `StaffPresetPicker.vue`
- `StaffAssignmentCard.vue`
- `NameSymbolButtonRow.vue`

Use these when changing sidebar UI before introducing new one-off inline patterns.

### Shared Sidebar Inputs

Repeated sidebar input styling was moved into `src/css/app.css`:

- `.sidebar-input`
- `.sidebar-input-compact`
- `.sidebar-input-centered`

Prefer those classes over repeating long Tailwind input strings when the visual treatment is meant to match the sidebar system.

### Popover Numeric Controls

Most compact numeric layout settings use `VerticalSliderControl.vue`. The visible number is the only trigger; the slider is teleported to `body` and positioned against the trigger so opening it never reflows either drawer. It clamps to the viewport, follows scroll and resize events, closes on outside pointer input or Escape, and restores trigger focus when dismissed explicitly.

Page margins intentionally retain their directional stepper controls. Stave count, number of systems, system spacing, spatium, staff headroom/footroom, and inter-stave spacing use the slider pattern. Headroom and footroom accept 0–30 line units.

## Preview Viewport Alignment

The horizontal page track fills the available score viewport. Each `.staff-page-wrapper` uses automatic block-axis margins: spare vertical space is shared above and below a page, but those margins resolve to zero when the page is taller than the track. This centers fitted pages without introducing negative overflow at 200% or higher zoom, so the top edge remains reachable through scrolling and drag-to-pan.

Do not replace this with an unconditional transform or `align-items: center`; centering an overflowing flex item that way can place its top edge outside the scrollable area. Print styles reset wrapper margins and remain independent of preview alignment.

## Adaptive Vertical Layout

Page rendering must preserve the requested stave and system counts, including on A5, B-series, Letter, Legal, and Tabloid pages. The fitting pipeline is split between `src/utils/staffMetrics.js`, `src/utils/staffGapUtils.js`, and the page-plan construction in `src/App.vue`:

1. Build each stave's natural metrics from the requested global/per-stave spatium and the requested `spaceAboveStaffLn` and `spaceBelowStaffLn` values.
2. Build the requested gap sequence from base inter-stave spacing, per-stave `gapAfter`, and group `spaceAfter` additions.
3. Fit system spacing to the page height.
4. Compress gaps first. If stave geometry alone is still too tall, scale staff metrics and gaps proportionally rather than dropping staves.
5. Render from the resulting page plan and expose its effective values to the controls.

Requested values remain the persistent source of truth. Automatic fitting must not overwrite them: a less constrained paper size, orientation, margin, stave count, or system count must be able to restore the originally requested spacing. Controls display the effective value in red with a requested-versus-rendered explanation whenever the page plan constrains it.

`spaceAboveStaffLn` and `spaceBelowStaffLn` are line-unit padding inside the complete VexFlow stave box, so they create visible separation even when `interStaveSpacing` is `0px`. The latter is only the extra gap between two complete boxes. Keep that distinction in labels, status text, calculations, and future tests.

## Preset Serialization Safety

Saving a preset uses IndexedDB and therefore requires fully serializable data. The preset snapshot must not pass live Vue-managed arrays or proxies directly into `structuredClone()`.

The save bug fixed in `v0.2.0` came from storing:

- `staves.value`
- `systems.value`
- `legacyCustomStaffGaps.value`

directly in the preset snapshot.

The correct pattern is to unwrap Vue proxies at the boundary and use the shared serializable clone helper:

```javascript
staves: cloneSerializable(toRaw(staves.value)),
systems: cloneSerializable(toRaw(systems.value)),
customStaffGaps: cloneSerializable(toRaw(legacyCustomStaffGaps.value)),
```

If preset saving breaks again with a clone/IndexedDB error, inspect the snapshot boundary first.

## Analytics Consent

Matomo integration is centralized in `src/utils/analyticsConsent.js` and presented through `src/components/CookieConsent.vue`.

- `requireConsent` is used, not merely `requireCookieConsent`, so neither tracking requests nor analytics cookies are allowed before opt-in.
- The Matomo script is injected only after consent. Do not move it into `index.html` or load it unconditionally.
- The app stores its accepted/rejected choice in local storage for six months. That entry is strictly limited to remembering the privacy choice.
- Rejecting or withdrawing calls Matomo's consent-revocation and cookie-deletion methods.
- Do Not Track prevents tracker activation.
- The production Matomo instance must independently enforce IP anonymisation, access control, and a documented report-retention period.

## Critical Findings: Staff Line Spacing (Spatium)

### The Problem
When implementing staff line spacing controls in VexFlow 5.0, the `spacing_between_lines_px` option appeared to be completely ignored, even though it was being passed correctly to the Stave constructor.

### The Root Cause
**VexFlow uses camelCase property names in TypeScript, but documentation shows snake_case examples.**

The confusion arose from:
1. VexFlow's older documentation and examples use `spacing_between_lines_px` (snake_case)
2. VexFlow 5.0's TypeScript source code uses `spacingBetweenLinesPx` (camelCase)
3. JavaScript's spread operator silently accepts any property name without error
4. The wrong property was added as a new field instead of overriding the default

### The Solution
```javascript
// ❌ WRONG - Does not work
const stave = new Stave(x, y, width, {
  spacing_between_lines_px: 15  // Ignored!
});

// ✅ CORRECT - Works perfectly
const stave = new Stave(x, y, width, {
  spacingBetweenLinesPx: 15  // Overrides default
});
```

### Source Code Evidence
From `vexflow/src/stave.ts` constructor:
```typescript
this.options = {
  verticalBarWidth: 10,
  numLines: 5,
  leftBar: true,
  rightBar: true,
  spacingBetweenLinesPx: Tables.STAVE_LINE_DISTANCE,  // camelCase!
  spaceAboveStaffLn: 4,
  spaceBelowStaffLn: 4,
  topTextPosition: 1,
  bottomTextPosition: 4,
  lineConfig: [],
  ...options,  // User options spread here
};
```

### How VexFlow Draws Staff Lines

1. **The `draw()` method** loops through each line:
   ```typescript
   for (let line = 0; line < numLines; line++) {
     y = this.getYForLine(line);
     if (this.options.lineConfig[line].visible) {
       ctx.beginPath();
       ctx.moveTo(x, y);
       ctx.lineTo(x + width, y);
       ctx.stroke();
     }
   }
   ```

2. **The `getYForLine()` method** calculates vertical position:
   ```typescript
   getYForLine(line: number): number {
     const spacing = this.options.spacingBetweenLinesPx;  // Uses camelCase!
     const headroom = this.options.spaceAboveStaffLn;
     return this.y + line * spacing + headroom * spacing;
   }
   ```

3. **Staff height calculation**:
   ```typescript
   height = (numLines + spaceAboveStaffLn) * spacingBetweenLinesPx
   ```
   - With defaults: (5 + 4) × 10 = 90 pixels
   - With spatium=20: (5 + 4) × 20 = 180 pixels

## VexFlow 5.0 Import Patterns

### Correct Import (ES Modules)
```javascript
import { Renderer, Stave, Barline } from 'vexflow';
```

### What NOT to do
```javascript
// ❌ Default import may not work properly in v5
import VexFlow from 'vexflow';
```

### Named Exports Available
- `Renderer` - Canvas/SVG renderer
- `Stave` - Staff/stave class
- `Barline` - Barline modifier with types
- `StaveNote`, `Voice`, `Formatter` - Note and layout classes
- Many more (see `vexflow/build/esm/src/index.js`)

## Common VexFlow Options (Correct Property Names)

### Stave Options
```javascript
{
  verticalBarWidth: 10,           // Width of bar end-markers
  numLines: 5,                     // Number of staff lines
  leftBar: true,                   // Draw left vertical bar
  rightBar: true,                  // Draw right vertical bar
  spacingBetweenLinesPx: 10,      // ✅ camelCase! Pixels between lines (spatium)
  spaceAboveStaffLn: 4,           // Staff lines of space above (headroom)
  spaceBelowStaffLn: 4,           // Staff lines of space below (footroom)
  topTextPosition: 1,             // Position for top text
  bottomTextPosition: 4,          // Position for bottom text
  lineConfig: []                  // Array of line visibility configs
}
```

### Staff Padding Options (spaceAboveStaffLn / spaceBelowStaffLn)

VexFlow reserves "padding" space above and below each staff for musical elements that extend beyond the 5 staff lines. These are measured in **line-units** (multiples of `spacingBetweenLinesPx`).

#### What They're For

**spaceAboveStaffLn (default: 4):**
- Ledger lines above the staff (high notes)
- Upward note stems
- Articulations above notes (accents, staccato)
- Slurs and ties arcing over the staff
- Dynamics and tempo markings above

**spaceBelowStaffLn (default: 4):**
- Ledger lines below the staff (low notes)
- Downward note stems
- Lyrics under the staff
- Articulations below notes
- Dynamics placed below

#### How They Affect Staff Height

```
Full Staff Height = (4 + spaceAboveLn + spaceBelowLn) × spatium

With defaults (spatium=10, above=4, below=4):
Full Height = (4 + 4 + 4) × 10 = 120 pixels
```

#### Visual Diagram

```
Position (y) passed to VexFlow Stave constructor
     │
     ▼
     ├─────────────────────────────── (y + 0)      ┐
     │  spaceAboveStaffLn × spatium                │ Headroom (40px default)
     │  Reserved for ledger lines, stems, etc.    │
     ├─────────────────────────────── (y + 40px)  ─┤ ← Top line (line 0)
     │  spatium                                    │
     ├─────────────────────────────── (y + 50px)   │
     │  spatium                                    │ The 5 visible
     ├─────────────────────────────── (y + 60px)   │ staff lines
     │  spatium                                    │ (4 × spatium = 40px)
     ├─────────────────────────────── (y + 70px)   │
     │  spatium                                    │
     ├─────────────────────────────── (y + 80px)  ─┤ ← Bottom line (line 4)
     │  spaceBelowStaffLn × spatium                │ Footroom (40px default)
     │  Reserved for ledger lines, lyrics         │
     └─────────────────────────────── (y + 120px) ┘
```

#### Setting Custom Values

```javascript
// Reduce headroom (tighter spacing above)
const stave = new Stave(x, y, width, {
  spacingBetweenLinesPx: 10,
  spaceAboveStaffLn: 2,  // Reduced from 4
  spaceBelowStaffLn: 4
});

// Increase footroom (more space for lyrics)
const stave = new Stave(x, y, width, {
  spacingBetweenLinesPx: 10,
  spaceAboveStaffLn: 4,
  spaceBelowStaffLn: 6  // Increased from 4
});

// Minimal padding (dense staff paper, no notes)
const stave = new Stave(x, y, width, {
  spacingBetweenLinesPx: 10,
  spaceAboveStaffLn: 0,  // No headroom
  spaceBelowStaffLn: 0   // No footroom
});
```


## Barline Control

### Setting Barline Types
```javascript
import { Barline, BarlineType } from 'vexflow';

// Show barlines (default)
stave.setBegBarType(BarlineType.SINGLE);
stave.setEndBarType(BarlineType.SINGLE);

// Hide barlines
stave.setBegBarType(BarlineType.NONE);
stave.setEndBarType(BarlineType.NONE);
```

### Available Barline Types
- `BarlineType.SINGLE` - Single vertical line
- `BarlineType.DOUBLE` - Double vertical lines
- `BarlineType.END` - Final barline (thin + thick)
- `BarlineType.REPEAT_BEGIN` - Repeat start
- `BarlineType.REPEAT_END` - Repeat end
- `BarlineType.REPEAT_BOTH` - Both repeat signs
- `BarlineType.NONE` - No barline

### Why this app draws its own barlines

The app does **not** use VexFlow's `Barline` for the barlines it renders. It
draws them by hand onto the render context, in `src/utils/barlines.js`.

The reason is structural: a VexFlow `Barline` is a stave modifier, so it can
only cross its own staff. It cannot span the gap between two staves. Every
barline in this app needs to span — down a bracketed group, or down the whole
system — so the drawing has to happen outside VexFlow.

**Both edges must therefore be suppressed unconditionally:**

```js
stave.setBegBarType(Barline.type.NONE)
stave.setEndBarType(Barline.type.NONE)
```

Do not "simplify" either of these away, and do not make them conditional.

The end bar type was once suppressed only when the right barline was switched
*off*. With it on, VexFlow kept drawing its default full-height `SINGLE` bar on
every stave underneath the hand-drawn one. That was invisible for the `SINGLE`
style because the two coincided exactly, so it survived review — but it made the
`INVISIBLE` style still show barlines and the `TICK` style show full bars with
ticks laid on top.

Note for anyone verifying this in the DOM: VexFlow draws its barlines as
**`<rect>`** elements, while `drawBarline` emits **`<path>`**. Counting only one
kind will miss the other and give a false pass.

### What VexFlow does and does not offer

`BarlineType` is `SINGLE, DOUBLE, END, REPEAT_BEGIN, REPEAT_END, REPEAT_BOTH,
NONE`. So:

- **"no barline" is native** (`NONE`) — but only per stave, so it cannot express
  "no spanning barline".
- **there is no tick barline type.** VexFlow ships the SMuFL glyph `barlineTick`
  (U+E039) in its glyph table, but nothing draws it as a barline.
- **repeats are native and this app does not implement them** — the one place
  VexFlow's barlines are ahead of the hand-drawn ones.

### `src/utils/barlines.js`

Plain functions with no Vue and no app state, so they unit-test without a
canvas:

- `getBarlineSpans(spanMode, groups, staffPositions)` — which vertical stretches
  get ink. `FULL_SCORE` gives one span for the whole system; `GROUPS_ONLY` gives
  one per group whose `spansBarline` is true, merged where they overlap.
  **There is no fallback when no group qualifies** — groups-only means exactly
  that. The fallback that used to exist made adding a first bracket delete
  barlines from every staff outside it.
- `spreadMeasures(total, systemCount, overrides)` — distributes a score-wide
  measure total across systems, remainder to the earlier ones, with hand-edited
  systems held fixed.
- `getMeasureBarlineXs(leftX, width, count)` — the evenly spaced divider
  positions inside one system.
- `drawBarline(ctx, x, spans, { style })` — merge-and-stroke, with
  invisible/tick/single/double/final styles.
- `getTickSpans(spans, staffPositions, lengthInSpatia)` — converts merged spans
  into one short span per covered staff. A tick is one spatium long and centred
  on the staff's top line, half above and half below. The spatium is derived per
  staff as `(staveBottom − staveTop) / 4`, not read from the global setting, so a
  staff carrying a `spatiumOverride` gets a tick scaled to it.

**Style geometry rule:** the outermost stroke always sits at `dx: 0`, i.e. on
the same x a single barline would use, and extra strokes are added to its left.
This is why switching style never moves the line the default `SINGLE` draws.

**Tick is a span transformation, not a drawing routine.** A tick hangs from each
staff's own top line, so it cannot use the merged spans every other style
shares — those deliberately run straight through the gaps between staves. The
caller swaps in `getTickSpans(...)` and `drawBarline` then strokes them with the
same single-stroke geometry `SINGLE` uses. Adding a style that behaves
per-staff therefore needs no new drawing code, only a different span list.

`INVISIBLE` has an empty stroke list, so it occupies a slot in the picker while
drawing nothing. It exists so "no right barline except a final bar at the end"
is one setting rather than a combination.

**The final bar is independent of the right-barline toggle.** It marks the end
of the piece, so it draws on the last system of the last page whether or not the
right barline is switched on, and replaces that system's ordinary style rather
than drawing on top of it.

`resolveGroupSpansBarline(group)` defaults from connector type — true for
`BRACKET` and `BRACE`, false for `SINGLE` and `DOUBLE`. That reproduces the
behaviour of the old hard-coded `ACCOLADE_CONNECTOR_TYPES` set, so presets saved
before the flag existed render unchanged.

## Connector Architecture and Custom Brace

### The Problem

The application needed two contradictory things at once:

1. Keep using VexFlow's built-in connectors wherever they are already good enough.
2. Replace only selected brace shapes, such as piano or harp braces in orchestral layouts, without patching VexFlow itself.

The immediate trigger was the brace geometry. VexFlow's native brace is usable, but its width and control points are hardcoded inside `StaveConnector.draw()`. That means the app could not ask VexFlow for:

- a narrower piano brace
- a slightly wider harp brace
- different brace geometry for one score while keeping the native brace elsewhere

### The VexFlow Limitation

In the installed VexFlow source, the brace width is defined directly inside the `BRACE` case:

```javascript
case StaveConnector.type.BRACE: {
  width = 12;
  const x1 = this.topStave.getX() - 2 + this.xShift;
  // ...
}
```

This is not exposed through a public configuration API. So there are only three realistic strategies:

1. Patch VexFlow directly.
2. Subclass `StaveConnector` and override brace drawing.
3. Add an app-level connector abstraction and let some connectors be native while others are custom.

The app uses option 3, with a custom renderer for `custom-brace-v1`.

### What Was Implemented

The connector implementation was moved into a dedicated utility:

- `src/utils/connectors.js`

That file provides:

- `NativeConnectorRenderer`
- `CustomBraceV1Renderer`
- `registerConnectorRenderer(...)`
- `getConnectorRendererClass(...)`
- `getRegisteredConnectorVariants()`
- `createConnectorRenderer(...)`

The rest of the app no longer needs to know how an individual brace is drawn. It only asks the connector factory to resolve the correct renderer for a group.

### Current Registry Contents

The connector registry now includes:

- `native`
- `custom-brace-v1`
- `custom-bracket-v1`
- `custom-bracket-plain-v1`
- `custom-single-v1`
- `custom-double-v1`

This matters because the app now treats connectors as a rendering backend choice instead of a fixed byproduct of `connectorType`.

### Group Data Shape

Each group can now carry:

```javascript
{
  connectorType: 'BRACE',
  connectorVariant: 'custom-brace-v1',
  connectorOptions: {
    width: 6,
    lineWidth: 1.4,
    flare: 0.82,
    waist: 0.12,
    inset: 2,
  }
}
```

These fields have distinct responsibilities:

- `connectorType`: musical meaning, such as `BRACE` or `BRACKET`
- `connectorVariant`: which renderer implementation to use
- `connectorOptions`: renderer-specific configuration for that one group

This separation matters because a group can stay semantically a brace while changing only the drawing backend.

### Why This Is Better Than Hardcoding Another Brace in `App.vue`

Before this work, every special connector would have pushed more rendering logic into the main score renderer. That would quickly turn the render loop into a switchboard of one-off shape code. The connector registry solves that by isolating geometry concerns in one place and keeping the main rendering flow small:

1. Normalize group data.
2. Resolve the renderer.
3. Draw.

That is easier to maintain, easier to document, and easier to extend.

### `custom-brace-v1` Geometry

`custom-brace-v1` is still deliberately close to VexFlow's original brace logic so it reads like an engraved score connector rather than a totally different symbol. The main difference is that the important parameters are now exposed:

- `width` controls how far the brace bows left
- `lineWidth` controls the stroke width
- `flare` controls how much the brace opens near the top and bottom
- `waist` controls how narrow it pulls inward around the center
- `inset` controls the horizontal anchor against the staves
- `fill` and `stroke` control how the path is painted
- `xShift` gives an extra local horizontal offset

The vertical span is calculated from the actual stave bounds:

```javascript
const topY = this.topStave.getYForLine(0)
const bottomY = this.bottomStave.getBottomLineBottomY()
```

This was chosen on purpose. It keeps the connector tied to the real visible staff area instead of depending on ad hoc pixel assumptions.

### `custom-bracket-v1` Geometry

The custom bracket renderer exists because the stock VexFlow bracket combines glyphs and a fixed stem style that is not precise enough for the editorial adjustments this app now supports.

The custom bracket draws:

1. one vertical stem
2. one top wing
3. one bottom wing
4. optional short left-edge stems so the wings can sit slightly above/below the outer staff lines without looking detached

The current geometry options are:

- `lineWidth`
- `hookWidth`
- `hookDepth`
- `hookVerticalOffset`
- `hookStemLength`
- `xShift`
- `color`

`hookVerticalOffset` and `hookStemLength` are the key engraving controls. They let the wing sit away from the staff while still visually melting back into the main vertical stroke.

### Custom Vertical-Line Connectors

The app now also uses custom renderers for the left-side single and double vertical lines.

This was necessary because VexFlow's native `SINGLE_LEFT` and `DOUBLE` connector types are positioned too much like barlines for this editor's grouping workflow. In practical terms:

- the single line needed to sit clearly left of the staff start
- the double line needed explicit line spacing and matching stroke thickness

The custom variants solve that with a small API:

`custom-single-v1`
- `lineWidth`
- `staffOffset`
- `xShift`
- `color`

`custom-double-v1`
- `lineWidth`
- `lineGap`
- `staffOffset`
- `xShift`
- `color`

This keeps the behavior deterministic and aligned with the human-facing group editor.

### Example: Native and Custom Braces Side by Side

```javascript
const nativeBraceGroup = {
  id: 'choir-piano',
  startStaffIndex: 0,
  endStaffIndex: 1,
  connectorType: 'BRACE',
  connectorVariant: 'native',
  connectorOptions: {},
}

const customBraceGroup = {
  id: 'harp',
  startStaffIndex: 2,
  endStaffIndex: 3,
  connectorType: 'BRACE',
  connectorVariant: 'custom-brace-v1',
  connectorOptions: {
    width: 8,
    flare: 0.82,
    waist: 0.12,
    lineWidth: 1.4,
  },
}
```

### Example: Register a New Connector Variant

```javascript
import { registerConnectorRenderer } from './src/utils/connectors.js'

class BoxBracketRenderer {
  static supports(connectorType) {
    return connectorType === 'BRACKET'
  }

  constructor({ topStave, bottomStave, options = {}, xShift = 0 }) {
    this.topStave = topStave
    this.bottomStave = bottomStave
    this.options = options
    this.xShift = xShift
    this.context = null
  }

  setContext(context) {
    this.context = context
    return this
  }

  draw() {
    if (!this.context) return

    const ctx = this.context
    const x = this.topStave.getX() - 6 + this.xShift
    const topY = this.topStave.getYForLine(0) - 6
    const bottomY = this.bottomStave.getBottomLineBottomY() + 6

    ctx.save()
    ctx.lineWidth = this.options.lineWidth ?? 2
    ctx.beginPath()
    ctx.moveTo(x + 6, topY)
    ctx.lineTo(x, topY)
    ctx.lineTo(x, bottomY)
    ctx.lineTo(x + 6, bottomY)
    ctx.stroke()
    ctx.restore()
  }
}

registerConnectorRenderer('box-bracket-v1', BoxBracketRenderer)
```

### Why A Registry Was Still Better Than Subclassing Everything

Some custom renderers could have been modeled as `StaveConnector` subclasses. But the registry is still the better outer architecture because:

1. the app must support both native and custom connectors side by side
2. not every future connector needs to inherit VexFlow internals
3. group data can stay stable even if a renderer implementation changes later
4. the editor UI can reason about variants generically

So the actual pattern is:

- app-level registry for renderer selection
- optional subclassing internally where useful
- group-level `connectorVariant` and `connectorOptions` as the stable public shape

### Can This Be Reused Outside the Vue App?

Yes.

The custom connector system is plain JavaScript. It does not depend on Vue for the drawing itself. Vue only supplies the data model and the preset flow. If a different project already uses VexFlow in a plain HTML page, it can reuse the connector module and call the renderer directly.

### Minimal Standalone HTML Example

```html
<!doctype html>
<html lang="en">
  <body>
    <canvas id="score" width="720" height="280"></canvas>

    <script type="module">
      import { Renderer, Stave } from 'https://cdn.jsdelivr.net/npm/vexflow@5.0.0/build/esm/entry/vexflow.js'
      import { createConnectorRenderer } from './connectors.js'

      const canvas = document.getElementById('score')
      const renderer = new Renderer(canvas, Renderer.Backends.CANVAS)
      const context = renderer.getContext()

      const topStave = new Stave(100, 40, 520, { spacingBetweenLinesPx: 10 })
      const bottomStave = new Stave(100, 140, 520, { spacingBetweenLinesPx: 10 })

      topStave.setContext(context).draw()
      bottomStave.setContext(context).draw()

      const connector = createConnectorRenderer({
        connectorType: 'BRACE',
        connectorVariant: 'custom-brace-v1',
        connectorOptions: {
          width: 8,
          lineWidth: 1.4,
          flare: 0.82,
          waist: 0.12,
          inset: 2,
        },
        topStave,
        bottomStave,
      })

      connector.setContext(context).draw()
    </script>
  </body>
</html>
```

### What Would Be Needed to Publish It as a Standalone Helper

Very little.

The connector utility is already mostly standalone. To publish it separately, the main improvements would be:

1. move `src/utils/connectors.js` into its own package or gist
2. export a documented stable API
3. provide a small README with VexFlow peer dependency notes
4. optionally add a few canned connector presets beyond `custom-brace-v1`

So the answer is yes: this feature can absolutely be extracted and reused in a plain HTML site that already has VexFlow. It is already structured in a way that makes that practical.

## Naming And Indentation Model

### The Earlier Logic Problem

Instrument and group labels originally behaved too much like page-anchored decorations. That led to several visible failures:

- indentation changes moved the system but not the names
- some fixes overcompensated and pushed names off the page to the left
- repeated-system group abbreviation toggles were hard to reason about

The root issue was conceptual: labels must be placed relative to the rendered staves and connectors, not relative to a page-left planning value.

### Current Model

The app now splits the logic like this:

- instrument names are anchored from their own rendered staff
- group names are anchored from their own rendered connector
- indentation reserves space before drawing
- display mode only decides which string is shown and whether it is visible

This is why the app now stores and uses:

- `showFullName` / `showAbbreviatedName` on staves
- `name`, `abbreviation`, `showGroupFullName`, and `showGroupAbbreviatedName` on groups

The important consequence is that changing first-system or repeated-system indentation should move the whole staff/name block as one visual unit.

## Gap Model And Spread Layout

### The Earlier Problem

The app originally leaned on a raw `customStaffGaps` array. That works internally, but it is not a good human authoring model and it interacted badly with spread-evenly mode.

### Current Model

The engine now treats these as the primary, human-facing spacing controls:

- `staves[].gapAfter`
- `groups[].spaceAfter`

It then compiles those into the internal gap sequence used by layout.

### Precedence

The current precedence is:

1. `staff.gapAfter`
2. `group.spaceAfter`
3. legacy `layout.customStaffGaps`
4. automatic distribution of remaining vertical space

### Spread Mode

Spread-evenly mode no longer clears explicit gap values. Instead, it:

1. sums all explicit preserved gaps
2. computes the remaining usable vertical space
3. distributes only the leftover amount across unspecified gap slots

That makes spread mode compatible with section breaks, piano/harp separation, and orchestral spacing patterns.

## Built-In Template Strategy

The built-in preset layer is no longer just a static list of staff names. It now encodes engraving intent:

- keyboard templates can hide per-staff names and use group labels
- orchestral templates can use merged desk names such as `Flute 1, 2`
- template groups can choose native or custom connector variants
- template groups can carry per-template connector geometry

This is why built-in presets remain JavaScript for now instead of pure JSON: helper functions still reduce a lot of repetitive data and normalize defaults. The external template documentation shows the JSON shape the app should eventually support once import/export is implemented.

## Clef Modifiers And Per-Staff Metrics

### The Problem

VexFlow can add clefs to a stave, but its clef glyph sizing is not automatically coupled to the stave's `spacingBetweenLinesPx`. That became visible as soon as the app added:

- per-staff clef selection
- per-staff clef offsets
- per-staff spatium overrides

Without extra logic, a staff could become larger or smaller while the clef stayed at the default VexFlow size.

### Current Model

The app now separates three responsibilities:

1. `staffMetrics.js` computes the rendered geometry for each staff, including per-staff spatium overrides.
2. `staveModifiers.js` applies clefs, clef annotations, and time signatures to each `Stave`.
3. Clef size is resolved from the rendered staff spacing before the stave is drawn.

That means clef scale now follows this chain:

- global spatium
- overridden per-staff spatium, if present
- optional per-staff clef scale multiplier

### Practical Consequence

If one staff is made smaller than the others, its clef also becomes smaller. If one staff uses a larger spatium, its clef grows with it. X/Y clef offsets are then applied after the size is resolved.

## Preset Organization And Saved Templates

The presets sidebar now uses folder-style accordion sections instead of one long flat list.

### Current Folder Model

- `My Presets`
- `Empty staves`
- `Solo & Chamber`
- `Orchestra`

Only one folder stays open at a time. All folders start collapsed.

### Saved Presets

User-created templates are saved into `My Presets` automatically. When no saved presets exist, the folder shows the empty-state text instead of rendering an empty card list.

### Why This Matters

The built-in templates now cover several engraving intents:

- completely empty staff paper
- solo and chamber music
- orchestral layouts

Grouping them as folders keeps the UI navigable as the preset set grows.

## Page-Level Auto Layout

### The Earlier Limitation

The spacing engine originally spread leftover vertical space only inside a system, across the staff gaps. Multi-system pages still used a fixed `systemSpacing` value between systems.

That produced a misleading result:

- staff gaps inside each system could look correct
- the page could still end with obvious unused space at the bottom
- changing a preset sometimes looked like it was "not auto-layouted" even though spread mode was enabled

### Current Behavior

The render planner now resolves system spacing in two stages:

1. compute the per-system staff-gap sequence
2. distribute any leftover page height across the inter-system gaps, while preserving the configured minimum `systemSpacing`

This makes spread mode act like a page-level fill mode for multi-system layouts, not only a per-system gap mode.

### Template Implication

For built-in presets that are meant to fill the page, `verticalAlignment: 'spread'` must be set explicitly. If a preset remains on `top`, the page will respect the configured system count and spacing, but it will not stretch to consume the remaining height.

## Debugging Tips

### 1. Check Option Names
Always verify property names match TypeScript source, not documentation examples.

### 2. Inspect Options After Creation
```javascript
const stave = new Stave(x, y, width, { spacingBetweenLinesPx: 20 });
console.log(stave.options.spacingBetweenLinesPx);  // Should be 20
console.log(stave.getSpacingBetweenLines());       // Should be 20
```

### 3. Use TypeScript Definitions
Check `vexflow/build/types/` for accurate type definitions and property names.

### 4. Browser DevTools
VexFlow objects are inspectable - check the `options` property directly.

## Performance Notes

### Canvas vs SVG
- **Canvas**: Faster for complex scores, better for printing
- **SVG**: Scalable, easier to style with CSS, better for web display

### Re-rendering
When options change, create a new Stave instance. VexFlow doesn't support updating options after construction.

## Music Notation Terminology

### Spatium
- **Definition**: The vertical distance between two consecutive staff lines
- **Standard value**: 10 pixels (VexFlow default)
- **Range**: Typically 4-20 pixels for readability
- **Effect**: Larger spatium = more space for notes, easier to read

### Staff vs Stave
Both terms are correct and interchangeable:
- **Staff** (American English)
- **Stave** (British English, VexFlow's choice)

## References

- [VexFlow GitHub Repository](https://github.com/vexflow/vexflow)
- [VexFlow TypeScript Source](https://github.com/vexflow/vexflow/tree/main/src)
- [VexFlow Tests](https://github.com/vexflow/vexflow/tree/main/tests)
- [VexFlow 5.0 Release](https://github.com/vexflow/vexflow/releases)

## Margin System and Auto-Spacing (v0.0.2)

### The Problem
Users need independent control over page margins (top, right, bottom, left) while ensuring all configured staves always fit on the page. Manual inter-stave spacing control conflicts with this requirement.

### The Solution: Auto-Recalculating Inter-Stave Spacing

When margins change, the system automatically recalculates inter-stave spacing to fit all staves within the available space.

#### Formula
```javascript
// Calculate usable height
const usableHeight = pageHeight - marginTop - marginBottom;

// Calculate total height of all staves (without gaps)
const totalStavesHeight = staffCount × staffHeight;

// Calculate remaining space for gaps
const availableSpaceForGaps = usableHeight - totalStavesHeight;

// Number of gaps = number of staves - 1
const numberOfGaps = staffCount - 1;

// Calculate spacing to fill the page exactly
const interStaveSpacing = availableSpaceForGaps / numberOfGaps;

// Apply minimum spacing for readability
const minSpacing = Math.max(5, staffHeight × 0.2);
const finalSpacing = Math.max(minSpacing, interStaveSpacing);
```

#### Key Behaviors
1. **Increasing top margin** → Top staff moves down, inter-stave spacing adjusts, bottom margin stays fixed
2. **Increasing bottom margin** → Bottom space grows, inter-stave spacing adjusts, top staff stays fixed
3. **Increasing both margins** → Staves compress with smaller spacing, all staves still fit
4. **Decreasing margins** → Staves spread out with larger spacing

#### Implementation Details
- Top staff anchored at `marginTop` (topSpacing = 0)
- Staff Y position: `marginTop + index × (staffHeight + staffGap)`
- Minimum spacing prevents overlapping: `max(5px, staffHeight × 0.2)`
- Both top and bottom margins always respected

### Visual Margin Guides

To make margins clearly visible, especially the bottom margin:

```javascript
// Draw dashed blue rectangle showing content area
twoDContext.strokeStyle = '#93c5fd'; // light blue
twoDContext.lineWidth = 1;
twoDContext.setLineDash([5, 5]); // dashed line
twoDContext.strokeRect(
  marginLeft,
  marginTop,
  pageWidth - marginLeft - marginRight,
  pageHeight - marginTop - marginBottom
);
twoDContext.setLineDash([]); // reset to solid line
```

**Visual indicators:**
- Grey solid border = Page edge
- Blue dashed border = Content area (inside margins)
- White space between = Margins (top/right/bottom/left)
- Staves = Rendered inside blue dashed area

### Margin Controls UI

**Features added in v0.0.2:**
- Input fields for direct value entry with `v-model.number`
- Minimum: 0px (no lower limit)
- Maximum: unlimited (removed 200px cap)
- +/- buttons for 10px increments
- Real-time auto-update on input change

```vue
<input
  type="number"
  v-model.number="marginTop"
  min="0"
  class="w-16 rounded-md border border-gray-300 px-2 py-1 text-center text-sm"
/>
```

### Print Functionality Enhancements

#### Dynamic @page Size Injection

```javascript
// Create dynamic style element
const printStyleElement = document.createElement('style');
printStyleElement.setAttribute('media', 'print');
printStyleElement.textContent = `
  @page {
    size: ${selectedPaperSize.value} ${selectedOrientation.value};
    margin: 0;
  }
`;
document.head.appendChild(printStyleElement);
```

#### Vue Lifecycle Integration
```javascript
onMounted(() => {
  updatePrintStyles();
});

onUnmounted(() => {
  if (printStyleElement && printStyleElement.parentNode) {
    printStyleElement.parentNode.removeChild(printStyleElement);
  }
});

// Watch for changes
watch([selectedPaperSize, selectedOrientation], () => {
  if (printStyleElement) {
    updatePrintStyles();
  }
});
```

#### Print CSS Enhancements
- Set `@page` size dynamically based on user selection
- Remove all margins, padding, and decorative elements
- Canvas scales to `width: 100%`, `height: auto`
- Hide all UI controls with `.print-hidden` class
- `page-break-inside: avoid` keeps canvas on single page

## Lessons Learned

1. **Always check TypeScript source** when documentation seems outdated
2. **Property name mismatches are silent** - no errors, just ignored options
3. **camelCase is the standard** for VexFlow 5.0+ (TypeScript convention)
4. **Test with minimal examples** to isolate issues
5. **VexFlow documentation lags behind** the TypeScript source code
6. **Auto-spacing maintains consistency** - Remove manual controls that conflict with layout requirements
7. **Visual feedback is critical** - Margin guides make changes immediately obvious
8. **Input validation matters** - Use `v-model.number` for type safety with number inputs
9. **Dynamic styles need cleanup** - Always remove injected DOM elements in onUnmounted
