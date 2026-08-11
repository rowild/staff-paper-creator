# Brackets — Requirements (Spec 2 of 3)

Date captured: 2026-08-11
Status: Requirements only. Not designed, not planned, not built.
Related: `barlines-design.md` (spec 1, built), `tempo-requirements.md` (spec 3)

Captured from the user's stated requirements plus findings verified against the
code. Written down because these were agreed in conversation and would otherwise
be lost.

## What the user asked for

1. **Each bracket type gets its own entry with its own icon** — dashed, straight,
   squared, and whatever else is possible. Add them all.
2. **Every bracket type gets options** such as line thickness.
3. **Per-instance custom values.** Changing one dashed bracket's thickness or
   offset must not change other dashed brackets' custom values.
4. **A scope choice** — "change current bracket only" vs "change all brackets of
   this type".
5. **Automatic nesting offsets.** A bracket must notice when another bracket of a
   different kind already covers those staves and offset itself accordingly.
   The hierarchy, in the user's words:
   - an all-encompassing bracket
   - then a group-encompassing bracket (woodwinds, brass, percussion, choir,
     strings)
   - then a sub-group bracket (e.g. 3 clarinets + 2 bass clarinets; or 4 horns
     on 2 staves)
   Outermost sits furthest from the staves; sub-groups sit closest. This matches
   standard engraving (Gould: braces nest inside brackets).
6. **Vertical text on square brackets**, for orchestra-with-choir setups where a
   large squared accolade encompasses a whole choir that itself contains piano
   accolades.

## Findings already verified against the code

Do not re-derive these.

### Requirement 3 is already satisfied

`connectorOptions` is stored per group, and `updateConnectorNumericOption(group, …)`
mutates only that group. Two dashed brackets already keep independent thickness.
What is missing is the **opposite** — the "change all brackets of this type"
broadcast in requirement 4.

### The `xOffset` / `xShift` sign trap — critical for requirement 5

Two X controls exist with **opposite signs**:

| Property | Set by | Formula | Sign |
| --- | --- | --- | --- |
| `connectorOptions.xShift` | the sidebar's "X offset" field (`BracketsSidebar.vue:862`) | `… + xShift` | negative = further left |
| `group.xOffset` | canvas dragging (`App.vue:891-896`), all presets | `staffLeftX − gap − 1 − xOffset` | positive = further left, clamped `[0, 50]` |

The field labelled "X offset" does not write the property named `xOffset`.

**Only `xOffset` reserves space.** `getGroupConnectorOffsetPx` feeds
`getStaffLabelOffsetPx` → `calculateNameIndent`, which decides how far the system
indents to make room. For BRACKET/BRACE groups it returns
`getConnectorOffsetPx(group.xOffset)` and **ignores `xShift` entirely**.

So auto-nesting must drive **`xOffset`**, not `xShift`, or every nested bracket
will overlap its instrument labels.

### No nesting logic exists today

`getStaffLabelOffsetPx` (`App.vue:480-490`) takes `Math.max(...)` across all
groups covering a staff — not a sum, and not a depth. Two nested groups currently
render at the **same X and collide**. Requirement 5 is the largest new piece of
logic in this spec.

### Vertical text is blocked in SVG mode

`src/utils/renderContext.js` abstracts fill, stroke, lineWidth, lineCap,
lineJoin, lineDash and font across the Canvas/SVG backends — but **not
transforms**. VexFlow's `SVGContext` has `scale()` but **no `rotate()` and no
`translate()`**; Canvas2D has both. SVG is the default render mode
(`App.vue:576`), so a Canvas-only implementation is not viable.

**Agreed approach:** extend `renderContext.js` with transform helpers following
its existing dual-path pattern — Canvas2D uses `ctx.rotate()`, SVG uses
`openGroup()` with a `transform` attribute.

### Current bracket inventory

Connector **types** in `connectors.js:19-29` — `BRACKET`, `BRACE`, `SINGLE`,
`DOUBLE` are reachable in the UI. `SINGLE_RIGHT`, `BOLD_DOUBLE_LEFT`,
`BOLD_DOUBLE_RIGHT`, `THIN_DOUBLE`, `NONE` are **mapped but unreachable**.

Render **variants** in the registry at `connectors.js:484-491` — `native`,
`custom-brace-v1`, `custom-bracket-v1`, `custom-bracket-plain-v1`,
`custom-single-v1`, `custom-double-v1`.

The registry is the extension point: `registerConnectorRenderer()` plus the
`supports(connectorType)` static guard means a new variant never touches
`App.vue`'s render loop.

### The thin straight bracket already half-exists

`custom-bracket-plain-v1` **is** the straight-line bracket, and the sidebar
already exposes a Thickness field for it (range 0.5–12, default 4). Setting it to
1 gives a thin straight bracket today. What is missing:

- no named preset for it
- **wrong line cap** — `CustomBracketRendererBase.setupContext()`
  (`connectors.js:285-291`) hard-codes `lineCap: 'round'`, while the
  single/double base uses `'butt'`. A round cap adds `lineWidth/2` past each
  endpoint; at 4px that is 2px of engraving-visible overhang.
- no `staffOffset` control, unlike the single line

### Variants that are cheap to add

Only *square bracket* needs new drawing code — swap `quadraticCurveTo` for
`lineTo` at `connectors.js:442`. The rest are option presets on existing
renderers:

| Variant | Use | Cost |
| --- | --- | --- |
| Thin plain bracket | divisi, informal grouping | preset + butt-cap option |
| Square bracket | older/Continental style | one `hookStyle: 'square'` branch |
| Sub-bracket | Vln I / Vln II inside Strings | preset: reduced lineWidth/hookWidth |
| Sub-brace | harp/keyboard divisi | preset: smaller width/lineWidth |
| Dashed / dotted | optional or ossia staves | `setRenderContextLineDash` already exists |
| Single-wing bracket | a2 markings | split `hookWidth` per end |

## Reusable from spec 1

`src/components/IconPickerRow.vue` was built for the barline style row and takes
the column count as a prop. The bracket row currently hard-codes `grid-cols-4`
(`BracketsSidebar.vue:33`) and uses text characters (`[`, `{`, `│`, `‖`). No
usable character exists for a dashed or square bracket, so the row should convert
to SVG icons wholesale rather than mixing text and SVG.

## Open questions before designing

- Does the "change all brackets of this type" scope apply to the current system
  only, or across all systems? Group changes already propagate across systems via
  `syncGroupsAcrossSystems`.
- How should nesting depth be computed when groups partially overlap rather than
  nest cleanly?
- How much offset per nesting level, and is it fixed px or spatium-relative?
