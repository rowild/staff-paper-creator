# Tempo Markings — Requirements (Spec 3 of 3)

Date captured: 2026-08-11
Status: Requirements only. Not designed, not planned, not built.
Related: `barlines-design.md` (spec 1, built), `brackets-requirements.md` (spec 2)

Captured from the user's stated requirements plus findings verified against the
code. Written down because these were agreed in conversation and would otherwise
be lost.

## What the user asked for

1. **System-level placement in general.**
2. **Per-group placement as well** — in an orchestral score, a tempo marking
   above each group (woodwinds, brass, strings, …), not only at the top.
3. **An "also place at the end of score" option** — a marking at the very bottom
   as well.
4. **A handle on every appearance** for custom tuning: an offset from the
   standard placement, adjustable by dragging.
5. **An opaque background option**, so a long tempo marking can sit over other
   symbols (barlines, staff lines) without them showing through.

## What already exists — do not rebuild

**Clefs and time signatures are already implemented**, per staff:

- `src/utils/staveModifiers.js` — `applyStaffModifiersToStave` handles clef,
  clef annotation (8va/8vb), clef X/Y offset, clef scale, and time signature.
- Called per staff per system at `App.vue:3028`.
- `alignSystemStaveModifiers` runs `Stave.formatBegModifiers` to align them
  across the system.
- UI in `src/components/StaffSymbolsPanel.vue`.
- `normalizeTimeSignatureSpec` (`App.vue:1300`) accepts `4/4`, `C`, `C|`.

Gaps in that existing work, noted but out of scope here:

- no key signature — `stave.addKeySignature()` is available and unused
- time signature has no offset/scale controls, unlike the clef
- both are per-staff only; no "apply to all staves" action

**Tempo markings do not exist at all.**

## Findings already verified against the code

### VexFlow provides what is needed

`stave.setTempo(options, y)` → `StaveTempo`, with a good option set:

```js
{ name, bpm, duration, dots, duration2, dots2, parenthesis }
```

That renders `Allegro ♩ = 120` with real note glyphs, including
metronome-equation forms (`♩. = ♩`) and parenthesised marks. Confirmed present in
the installed VexFlow 5 build (`build/types/src/stavetempo.d.ts`).

### Recommended home: system-level, not per-staff

Three options were weighed:

| Option | Mechanism | Problem |
| --- | --- | --- |
| Per-staff modifier | extend `applyStaffModifiersToStave` | tempo is a *system* property; it would repeat on every staff of every system and need suppression flags to fake correctness |
| Marginalia field | extend `MARGINALIA_FIELD_SPECS` | marginalia is **page-level** (title block, `reservedTopHeight`), not system-anchored, and gives no note glyph |
| **System-level markings** ← chosen | new state slice keyed by system, rendered in a per-system pass | needs new state, but the anchor is correct |

The render loop already builds a `systemLayouts[]` array (`App.vue:2996`)
carrying exactly the per-system context a tempo mark needs —
`renderedStaffLeftX`, `systemIndex`, `staffMetrics` — and
`allStaffPositions[sysIdx][0].staveTop` gives the Y anchor. It mirrors how
barlines are handled: **a per-system pass after the staff loop.**

Suggested shape: `src/utils/systemMarkings.js` as a sibling to
`staveModifiers.js`, plus a `SystemMarkingsPanel.vue` sibling to
`StaffSymbolsPanel.vue`.

State must be **keyed by system index**, since tempo normally appears on system 0
only or at explicit tempo changes.

### Per-group placement is cheap

`getGroupBarlineSpans` in `src/utils/barlines.js` already yields per-group top
and bottom Y for exactly the groups that should carry marks. Reuse it rather than
recomputing group bounds.

### ⚠️ Drag handles are gated to page 1

The handle machinery exists — `ELEMENT_TYPES.HANDLE` in
`src/composables/useHitDetection.js`, drag states in
`src/machines/interactionMachine.js`, and `HANDLE_RADIUS` hit circles. **But
every `registerElement` call in the render loop is wrapped in
`if (pagePlan.pageIndex === 0)`** (`App.vue:3342`, `3375`, `3389`, `3411`).

So tempo marks on page 2 and later would render but **not be draggable**.
Requirement 4 needs that page-1-only limit lifted, which is real work beyond the
tempo feature itself and affects bracket handles too.

### Opaque background is straightforward

The overlay passes already run after the staves are drawn, so a filled rect
behind the text works in both Canvas and SVG backends. In SVG, z-order is
document order, and the marking pass would come last.

No transform work is needed here — unlike the bracket vertical-text requirement,
tempo text is horizontal.

## Open questions before designing

- Should the end-of-score marking be the same content as the system marking, or
  its own text?
- Do per-group marks default to a group's name/abbreviation, or are they
  independent text?
- Does a tempo mark belong to a system across all pages, or should it be
  per-page-per-system?
- Should the handle adjust the offset for that one appearance, or for every
  appearance of the same marking?
