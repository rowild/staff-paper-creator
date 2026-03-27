# VexFlow Documentation Notes for Multi-Staff Score Connectors and Barlines

Accessed: 2026-03-26

Project context:
- App under study: `paper-formats-vexflow`
- Installed VexFlow version in this repo: `5.0.0`
- Main local implementation file: `src/App.vue`

This document focuses on:
- barlines at the beginning and end of systems
- brackets, braces, and connector lines
- grouped staves versus full-score spanning lines
- what VexFlow can do directly
- what this app currently does itself
- what is required to support:
  - the first barline spanning all staves
  - a user option for the last barline to span all staves or only staff groups

## 1. Executive Summary

The central finding is simple:

VexFlow does not infer score hierarchy from your groups. It gives you drawing primitives:
- per-staff barlines on each `Stave`
- two-stave connectors through `StaveConnector`
- one convenience helper on `System` that creates a connector from the first stave to the last stave

So if a score needs:
- inner group barlines only for bracketed / braced families
- but also an outer opening barline through the entire score

that outer full-height opening line must be created explicitly. It will not appear automatically just because smaller staff groups exist.

That matches the bug you described. In this app, group barlines are currently computed from group intervals only. There is no implicit full-score interval, so the first barline spans only the groups, not the entire score.

## 2. The Relevant VexFlow Primitives

### 2.1 `Stave`: per-staff barlines

Relevant API:
- `stave.setBegBarType(...)`
- `stave.setEndBarType(...)`

Relevant enum in `stavebarline.js`:
- `SINGLE`
- `DOUBLE`
- `END`
- `REPEAT_BEGIN`
- `REPEAT_END`
- `REPEAT_BOTH`
- `NONE`

Important detail:
- these methods affect one stave only
- they do not create a line spanning multiple staves

In other words:
- `setBegBarType(Barline.type.SINGLE)` gives a left barline on that stave
- `setEndBarType(Barline.type.END)` gives a final thin-thick ending barline on that stave
- but there is no automatic “extend this through the whole orchestral system” behavior

### 2.2 `StaveConnector`: cross-staff connector between a top and bottom stave

`StaveConnector` is the main cross-staff primitive. It takes exactly:
- `topStave`
- `bottomStave`

It therefore spans one continuous vertical range only, from the chosen top stave to the chosen bottom stave.

Supported connector types in VexFlow 5:
- `SINGLE_RIGHT`
- `SINGLE_LEFT`
- `SINGLE` (alias of `SINGLE_LEFT`)
- `DOUBLE`
- `BRACE`
- `BRACKET`
- `BOLD_DOUBLE_LEFT`
- `BOLD_DOUBLE_RIGHT`
- `THIN_DOUBLE`
- `NONE`

Interpretation:
- `SINGLE_LEFT`: a simple left vertical connector
- `SINGLE_RIGHT`: a simple right vertical connector
- `BRACE`: piano-style curly brace
- `BRACKET`: orchestral square bracket
- `DOUBLE`: two thin vertical lines
- `THIN_DOUBLE`: right-side double thin connector
- `BOLD_DOUBLE_LEFT` / `BOLD_DOUBLE_RIGHT`: repeat-style heavy+thin vertical connector

Important limitation:
- `StaveConnector` has no concept of nested score families
- it does not know what a “system” or “full score” means unless you pass the first and last stave yourself
- if you want one full-score line plus several inner group connectors, you must instantiate multiple connectors

### 2.3 `System`: high-level multi-staff helper

`System` provides:
- `addStave(...)`
- `addConnector(type = 'double')`

Critical behavior:
- `System.addConnector()` creates a connector from the first stave in the system to the last stave in the system
- that is the most direct built-in way to get a full-score spanning connector

Also important:
- `System.addStave()` forces `leftBar: false` in its internal stave options
- this strongly suggests that, in `System`-based score layout, VexFlow expects the outer left connection to be drawn via connectors, not via each stave’s own left barline

Practical consequence:
- for orchestral or piano-style systems, the “outer opening line through all staves” is conceptually a connector problem, not merely a per-staff barline problem

## 3. How VexFlow Itself Combines These Pieces

The VexFlow tests are more useful than the public examples page for this topic because they show the intended composition patterns very clearly.

### 3.1 Braces and brackets are layered with a separate single line

In `staveconnector_tests.js`, the brace and bracket examples create:
- one `BRACE` or `BRACKET` connector
- plus one `SINGLE` connector

This matters a lot.

It means:
- the visual grouping symbol and the continuous vertical line are treated as separate layers
- a brace or bracket by itself is not the whole grouping treatment
- the usual notation look is achieved by drawing the symbol and the line together

This is very close to your use case:
- inner groups can have a bracket or brace
- the full score still needs its own outer opening line

### 3.2 Repeat and final barline looks are composed from per-staff barlines plus cross-staff connectors

The VexFlow connector tests also show patterns like:
- set `REPEAT_BEGIN` or `REPEAT_END` on each stave
- then draw `BOLD_DOUBLE_LEFT` or `BOLD_DOUBLE_RIGHT` as a connector across the pair/group

This shows that VexFlow’s design is compositional:
- stave-level barline glyphs live on the stave
- full-height cross-staff continuity is added with `StaveConnector`

This is exactly the conceptual split needed for your requested “last barline policy”:
- the symbol style can come from the stave barline type
- the span policy can come from whether you draw the connector across all staves or only within groups

### 3.3 Modifier alignment matters for some connector types

The tests also show explicit uses of:
- `stave.getModifierXShift()`
- `connector.setXShift(...)`

This appears when clefs, time signatures, key signatures, or repeat barlines affect the left-side geometry.

For your current empty-paper use case, this is less critical because you are not stacking many left modifiers on each stave.

But it becomes important if you later render actual score content:
- left connectors may need x-shift adjustment
- especially repeat-style left connectors
- and braces already expose `xShift` behavior in VexFlow

## 4. How VexFlow Draws Connector Geometry

### 4.1 Vertical extent

`StaveConnector.draw()` computes:
- top from the top stave’s first line
- bottom from the bottom stave’s last line

So the connector spans the musical staff region, not arbitrary application-defined bounds.

That means:
- if you want a line from the top line of the first staff to the bottom line of the last staff, `StaveConnector` is aligned with that need
- if you want custom span behavior outside those bounds, custom drawing is still reasonable

### 4.2 Left versus right side

Connector placement is type-dependent:
- left-side connectors use the left x-position of the top stave
- right-side connectors use `stave.getX() + stave.getWidth()`

Therefore:
- opening full-score line on the left is naturally modeled by `SINGLE_LEFT`
- closing full-score line on the right is naturally modeled by `SINGLE_RIGHT`
- more elaborate final-bar variants can use `THIN_DOUBLE` or `BOLD_DOUBLE_RIGHT`

### 4.3 `xShift` support is uneven

The VexFlow source makes it clear:
- braces use `xShift`
- repeat/bold-double alignment is sensitive to offsets
- not every connector type exposes equally flexible positioning behavior

This is relevant to your current app because you already discovered a related issue:
- your own code comments note that x-offset handling effectively matters only for brace in the current VexFlow connector path

## 5. What the Current App Does

The current app does not use VexFlow’s orchestral `System` connector model directly for barline span policy.

Instead it does two different things:

### 5.1 Per-staff left and right barlines

In `src/App.vue`, each stave is created with:
- `new Stave(...)`
- then optionally:
  - `stave.setBegBarType(Barline.type.NONE)`
  - `stave.setEndBarType(Barline.type.NONE)`

This controls whether each stave shows its own left or right barline at all.

### 5.2 Cross-staff group barlines are custom-drawn, not created with `StaveConnector`

The app defines:
- `drawContinuousGroupBarlines(ctx, x, intervals)`

This function:
- takes vertical intervals
- sorts them
- merges overlapping / touching intervals
- draws plain vertical strokes for the merged intervals

Then, when `showLeftBarline` or `showRightBarline` is enabled, the app computes intervals only from:
- groups whose `connectorType` is in `ACCOLADE_CONNECTOR_TYPES`
- currently `BRACKET` and `BRACE`

That means the app’s current left/right spanning logic is:
- bracket/brace groups define which staves belong to an interval
- only those intervals get full-height cross-staff vertical lines

This is the direct reason your opening full-score barline is wrong:
- if no bracket/brace group spans from first staff to last staff
- no full-score interval is produced
- therefore no full-score opening barline is drawn

### 5.3 Group symbols themselves are handled separately

Later in the render pass the app iterates group objects and draws:
- a custom aligned square bracket for `BRACKET`
- VexFlow `StaveConnector` for other connector types such as `BRACE`, `DOUBLE`, etc.

So the current app is already following the same conceptual layering VexFlow’s tests use:
- one layer for vertical span lines
- another for bracket / brace symbols

That is good news, because it means the desired fix does not require changing the whole architecture.

## 6. Why the First Barlines Are Not Automatically Full-Score

The reason is not that VexFlow is “failing” to do this automatically.

The real reason is:
- the app is not asking for a full-score span anywhere
- and VexFlow does not infer one from nested groups

The opening full-score barline is a score-level policy decision.

Your current code only encodes group-level intervals.

So the missing full-score start line is expected from the current implementation.

## 7. The Correct Mental Model for Orchestral Score Start / End Lines

For orchestral scores, there are usually three distinct concepts:

### 7.1 Outer score connector

One line spanning from the first staff to the last staff.

Typical use:
- at the very beginning of the system
- often also at the very end, depending on engraving style and score context

### 7.2 Inner family connectors

Lines spanning a subset such as:
- woodwinds
- brass
- strings
- piano RH/LH

These are often paired with:
- a bracket
- a brace

### 7.3 Per-staff barline glyph style

Each stave still has its own barline style, e.g.:
- single
- double
- final end
- repeat begin / end

So span and symbol are related but not identical concerns.

## 8. What This Means for Your Required Behavior

You asked for two specific behaviors:

### 8.1 First barline of the score must go through all staves

This should be treated as a score-level rule.

Recommended rule:
- if left barlines are enabled, the first system should always draw one outer full-score left vertical line from the first staff to the last staff
- inner group barlines may still also be drawn if desired

Important distinction:
- “first barline of the score” probably means the first system only
- not every subsequent system

If that is your intended engraving rule, the implementation should apply the full-score left span only when `systemIndex === 0`

### 8.2 Last barline should be user-selectable: full score or groups only

This is best modeled as a span policy option, for example:
- `FULL_SCORE`
- `GROUPS_ONLY`

Meaning:
- `FULL_SCORE`: one right-side span from first staff to last staff
- `GROUPS_ONLY`: keep current behavior, using only group-derived intervals

You could also add a third future-safe option:
- `NONE`

but your current request only requires:
- all staves
- or only the groups

## 9. Best Implementation Strategy in This App

Because the app already custom-draws the cross-staff barlines, the cleanest solution is probably to keep doing that.

### 9.1 Why custom drawing is the least disruptive option

Reasons:
- you already have `drawContinuousGroupBarlines(...)`
- you already compute exact staff top and bottom bounds
- you already separate group symbols from vertical span lines
- you avoid connector x-shift quirks for non-brace types

So the most direct fix is not “replace everything with `StaveConnector`”.

It is:
- extend the interval-generation policy
- keep the drawing helper

### 9.2 Suggested interval policies

For the left side:
- on system `0`, add one interval:
  - `top = first staff top`
  - `bottom = last staff bottom`
- on later systems:
  - choose the desired engraving rule
  - either group-only, or also full-score if you want system-opening full-score lines everywhere

For the right side:
- if policy is `FULL_SCORE`, use one interval from first staff to last staff
- if policy is `GROUPS_ONLY`, use the current merged bracket/brace group intervals

### 9.3 Why this matches VexFlow’s own design

Even though you are custom-drawing the span lines, the logic still mirrors VexFlow’s architecture:
- outer full-score span is one explicit connector/span
- inner groups are separate explicit spans
- nothing is inferred automatically

So this is aligned with VexFlow’s design philosophy.

## 10. When You Might Prefer Real `StaveConnector` Objects Instead

You may want to switch to actual connectors for some cases.

### Good candidates

- left full-score opening line via `StaveConnector.type.SINGLE_LEFT`
- right full-score ending line via `StaveConnector.type.SINGLE_RIGHT`
- final double / end-style right span via `THIN_DOUBLE` or `BOLD_DOUBLE_RIGHT`
- piano brace groups via `BRACE`

### Less compelling candidates in this app

- the plain group barline intervals currently handled by `drawContinuousGroupBarlines(...)`

Why less compelling:
- custom drawing is already deterministic
- merging intervals is easy in your helper
- you are not relying on VexFlow’s internal x-offset layout for these lines

## 11. Important Edge Cases

### 11.1 No bracket/brace groups at all

In a full score with no defined groups:
- the first-system full-score opening barline should still work

This is another reason the outer line must not be derived only from groups.

### 11.2 Nested groups

Example:
- full score outer line
- strings bracket inside
- piano brace inside

This is not representable as one connector call.

It must be layered:
- one full-score span
- one or more family spans
- one or more bracket/brace symbols

### 11.3 Discontinuous groups

If a user ever defines non-contiguous families, a single connector cannot represent that.

Your current interval logic assumes a continuous start/end range, which is compatible with VexFlow’s connector model.

### 11.4 Repeat signs or actual score content later

If you later turn this paper generator into a real notation renderer with clefs, keys, and repeats:
- left-side connector alignment may need `getModifierXShift()`
- repeat-style start and end spans should be tested carefully

That is documented in VexFlow’s own tests.

## 12. Concrete Upstream Findings Worth Remembering

1. `System.addConnector()` spans from the first stave to the last stave. This is the closest upstream concept to your “through all staves” requirement.

2. `StaveConnector` is not group-aware. It is only a top/bottom pair.

3. `Stave.setBegBarType()` and `setEndBarType()` are per-staff only.

4. VexFlow’s own brace and bracket examples layer a separate single vertical connector alongside the symbol.

5. VexFlow’s own repeat/final barline tests combine stave barline types with cross-staff connectors instead of expecting one object to do both jobs.

## 13. Direct Mapping to This Codebase

Relevant local code:
- `src/App.vue`

Key local functions / sections:
- `drawContinuousGroupBarlines(...)`
- `ACCOLADE_CONNECTOR_TYPES`
- stave creation with `setBegBarType()` / `setEndBarType()`
- the render pass that computes `accoladeIntervals`
- the render pass that draws group symbols via bracket or `StaveConnector`

Current behavior in plain English:
- every stave draws its own left/right barline unless toggled off
- then the app draws extra continuous group barlines only for bracket/brace groups
- there is no explicit outer full-score opening or closing interval

Therefore:
- first full-score opening barline is missing unless a group spans everything
- last full-score policy is not currently modeled as a separate option

## 14. Recommended Specification for Future Implementation

If you later implement this, the behavior spec should be:

### Opening side

- `showLeftBarline = false`
  - no opening cross-staff line

- `showLeftBarline = true`
  - draw outer full-score opening line on the first system from first staff to last staff
  - optionally continue drawing inner group opening spans if those are part of the engraving design

### Closing side

- `showRightBarline = false`
  - no closing cross-staff line

- `showRightBarline = true`
  - `rightBarlineSpanPolicy = FULL_SCORE`
    - draw one closing line from first staff to last staff
  - `rightBarlineSpanPolicy = GROUPS_ONLY`
    - draw only the group-derived intervals

Optional future extension:
- `rightBarlineStyle = SINGLE | DOUBLE | END | REPEAT_END`
- separate span policy from style policy

That separation is the most VexFlow-compatible model.

## 15. Source List

Primary upstream sources:
- https://github.com/vexflow/vexflow
- https://vexflow.github.io/vexflow-docs/
- https://vexflow.github.io/vexflow-examples/
- https://raw.githubusercontent.com/vexflow/vexflow/5.0.0/build/esm/src/staveconnector.js
- https://raw.githubusercontent.com/vexflow/vexflow/5.0.0/build/esm/src/stave.js
- https://raw.githubusercontent.com/vexflow/vexflow/5.0.0/build/esm/src/stavebarline.js
- https://raw.githubusercontent.com/vexflow/vexflow/5.0.0/build/esm/src/system.js
- https://raw.githubusercontent.com/vexflow/vexflow/5.0.0/build/esm/tests/staveconnector_tests.js
- https://raw.githubusercontent.com/vexflow/vexflow/5.0.0/build/esm/tests/stave_tests.js

Additional discussion / context:
- https://groups.google.com/g/vexflow/c/K_5B9CgryTs
- https://groups.google.com/g/vexflow/c/1aHszz-f4HQ
- https://medium.com/@bran.rowell/rendering-music-data-with-vexflow-4e742e32ba0c

Local repo sources examined:
- `src/App.vue`
- `src/components/BracketsSidebar.vue`
- `src/utils/builtInPresets.js`
- `node_modules/vexflow/build/esm/src/staveconnector.js`
- `node_modules/vexflow/build/esm/src/stave.js`
- `node_modules/vexflow/build/esm/src/stavebarline.js`
- `node_modules/vexflow/build/esm/src/system.js`
- `node_modules/vexflow/build/esm/tests/staveconnector_tests.js`

## 16. Bottom Line

Your requested behavior is fully compatible with VexFlow, but it is not automatic.

The library gives you enough primitives to do it cleanly:
- per-staff barline style on `Stave`
- explicit full-span or group-span connectors using `StaveConnector`
- or, in this app, explicit interval drawing using your existing custom helper

The missing first-system outer barline is a policy gap in the current app, not an unavoidable limitation of VexFlow.

The last-barline option should be modeled as:
- span policy, not merely visibility

That is the key design decision to carry forward.
