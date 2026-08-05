# staff-paper-creator

Printable music staff paper generator built with Vue 3, Vite, VexFlow, Tailwind CSS, and XState.

## Overview

This app renders configurable blank staff paper for print. The current codebase supports:

- Multiple paper sizes and orientations
- Page margin controls
- Adjustable staff spacing (`spatium`)
- Multiple systems per page with configurable system spacing
- Instrument names and preset storage
- Bracket and brace grouping workflows
- Built-in preset install/uninstall system (hide templates, reinstall from modal)
- Browser print output
- Icon-first action controls with JS tooltips
- Viewport-constrained canvas area with internal drag-to-pan for oversized pages
- Safe vertical preview centering that retains a reachable top edge at high zoom
- Two-line format summary showing paper, orientation, dimensions, and stave count
- Marginalia visibility toggle that hides rendered marginalia without clearing its content
- Shared icon-based text-style controls for instrument names, marginalia, and bracket group names
- Canvas-rendered underline and strike-through support in the page preview
- Connector variants that allow native VexFlow braces/brackets and app-defined custom connectors to coexist
- A reusable `custom-brace-v1` connector with per-group geometry options
- Reusable custom `SINGLE` and `DOUBLE` vertical-line connectors with explicit thickness, gap, and offset control
- Human-facing spacing controls through `gapAfter` on staves and `spaceAfter` on groups
- Adaptive vertical fitting that preserves requested stave and system counts across every paper size and orientation
- Linked requested/effective layout controls that visibly report page-constrained spacing
- Fixed popover sliders for compact, immediate numeric layout editing
- A narrow, icon-first Quick Presets drawer for orientation, paper size, and stave count
- Separate full-name and abbreviated-name visibility toggles for both instrument and group labels
- Built-in keyboard, vocal, piano, and orchestral templates with template-specific connector geometry
- Consent-gated, self-hosted Matomo analytics with equal accept/reject choices and a persistent withdrawal control

## Stack

- Vue 3 with Composition API
- Vite 8
- VexFlow 5
- Tailwind CSS 4
- XState 5
- Vitest

## Package Manager

This repository uses `pnpm`.

- Install dependencies with `pnpm install`
- Do not add or regenerate `package-lock.json`
- Commit `pnpm-lock.yaml` when dependencies change

## Scripts

```bash
pnpm install
pnpm dev
pnpm build
pnpm preview
pnpm test
pnpm test:watch
```

The Vite root is [`src/index.html`](src/index.html), so the app runs from the `src` directory rather than the repository root.

## Project Structure

```text
src/
  App.vue                    Main application shell and canvas rendering flow
  components/                Sidebar and dialog UI
  composables/               Canvas events, hit detection, app mode
  css/app.css                Tailwind entrypoint and custom CSS
  js/paperUtils.js           Paper-size and margin calculations
  machines/                  XState interaction machine
  utils/                     Staff fitting, geometry, presets, consent, and storage helpers
public/                      Static assets
dist/                        Production build output
.claude/                     Local plans, agents, and project notes
```

## Testing

Current baseline:

- `pnpm test` passes with 120 tests across 11 test files (verified 2026-08-05)
- `pnpm build` succeeds

Vitest specs live alongside the source under `src/`.

## Notes

- VexFlow 5 uses camelCase option names such as `spacingBetweenLinesPx`
- The application is JavaScript-only; there is no TypeScript setup
- IndexedDB preset storage uses the project key `staff-paper-creator`
- The UI uses a local system-font stack and makes no pre-consent font request to a third party
- The page itself does not scroll during editing; canvas overflow is contained inside `#staff-container`
- Oversized canvas layouts can be panned by dragging inside the staff viewport
- Pages center vertically while they fit; zoomed pages that overflow remain top-origin for reliable scrolling and drag-to-pan
- Text formatting supports multi-select bold, italic, underline, and strike-through styling
- Marginalia supports both visibility toggling and independent styling for content and prefix labels
- Spread-evenly templates now load in true auto-spacing mode instead of only toggling the UI state
- Spread-evenly mode now preserves explicit staff/group gaps and distributes only the remaining vertical space
- Staff and group names now follow the rendered system indentation instead of remaining page-anchored
- Clicking the same staff twice in Brackets mode creates a single-staff connector
- Both the Quick Presets drawer and the configuration drawer start closed to keep the paper preview unobstructed

## Privacy and Analytics

Matomo site ID 8 is loaded from `https://matomo.rowild.at/` only after explicit analytics consent. Before consent or after rejection, no Matomo script, tracking request, or analytics cookie is used. The banner gives accept and reject equal prominence, Do Not Track is respected, and the saved preference expires after six months. The **Cookies** link in the configuration drawer footer reopens the consent dialog so analytics consent can be withdrawn at any time.

The implementation lives in [CookieConsent.vue](src/components/CookieConsent.vue) and [analyticsConsent.js](src/utils/analyticsConsent.js). The full visitor-facing disclosure is available from the consent dialog. Production operators must also keep the Matomo server's IP-anonymisation, access controls, and report-retention settings aligned with that disclosure.

## Built-in Templates

The current preset library includes:

- Example blank staff layouts: `8-line Example`, `9-line Example`, `10-line Example`, `12-line Example`, `16-line Example`
- Ensemble templates: `String Quartet`, `String Quintet`, `Woodwind Quintet`
- Orchestral templates: `String Orchestra`, `Classical Orchestra`, `Regular Orchestra`, `Large Orchestra`
- Keyboard/vocal templates: `Piano Solo`, `2 Pianos`, `Voice and Piano`

Notable template behavior:

- `Piano Solo` and `2 Pianos` use native VexFlow braces and group-level piano labels instead of repeated per-staff keyboard labels.
- `Voice and Piano` uses a single vertical line for the voice staff and a native piano brace with group naming.
- `Large Orchestra` uses custom braces for piano and harps, lighter custom brackets, merged desk labels, and spread-mode A3 layout.

## Custom Connectors

The app now has a connector abstraction layer on top of VexFlow. Instead of hard-wiring every non-bracket connector directly in the render loop, each group can declare:

- `connectorType`: the musical intent, for example `BRACE` or `BRACKET`
- `connectorVariant`: the renderer implementation, for example `native` or `custom-brace-v1`
- `connectorOptions`: per-instance settings passed into that renderer

This makes it possible to keep using VexFlow's own connectors where they are sufficient, while selectively swapping in custom geometry where VexFlow is too rigid.

### Why This Was Added

VexFlow's native brace is not configurable through a public API. In the installed VexFlow code, the brace width is hardcoded inside `StaveConnector.draw()`. That means there is no supported way to say "use the normal brace, but make it narrower for harp or piano". Instead of patching VexFlow directly, the app now uses a small connector registry and a custom brace renderer.

### Where It Lives

- Connector registry and renderers: [src/utils/connectors.js](src/utils/connectors.js)
- Group defaults and template usage: [src/utils/builtInPresets.js](src/utils/builtInPresets.js)
- Group normalization and canvas dispatch: [src/App.vue](src/App.vue)

### How It Works

The render flow is:

1. A system group stores `connectorType`, `connectorVariant`, and `connectorOptions`.
2. Group data is normalized when presets or templates are loaded.
3. The canvas renderer calls `createConnectorRenderer(...)`.
4. The registry picks the appropriate renderer class.
5. That renderer receives the target staves and its per-group options, then draws itself.

This means a brace group can stay musically a `BRACE`, while the visual implementation can be either:

- `native` for the stock VexFlow brace
- `custom-brace-v1` for the app's configurable curved brace

### Current Connector Variants

The built-in connector variants are:

- `native`
- `custom-brace-v1`
- `custom-bracket-v1`
- `custom-bracket-plain-v1`
- `custom-single-v1`
- `custom-double-v1`

`native` delegates directly to `VexFlow.StaveConnector`. The others are app-defined renderers registered in the connector registry.

### Current `custom-brace-v1` API

`custom-brace-v1` currently supports these options:

- `width`
- `lineWidth`
- `flare`
- `waist`
- `inset`
- `fill`
- `stroke`
- `xShift`

### Current `custom-bracket-v1` API

`custom-bracket-v1` is the winged bracket used for the lighter orchestral bracket look. It currently supports:

- `lineWidth`
- `hookWidth`
- `hookDepth`
- `hookVerticalOffset`
- `hookStemLength`
- `xShift`
- `color`

### Current `custom-bracket-plain-v1` API

`custom-bracket-plain-v1` is the wingless bracket variant. It supports:

- `lineWidth`
- `xShift`
- `color`

### Current Vertical-Line Connector APIs

The custom vertical-line connectors are used for the left-side single and double line cases where VexFlow's stock line placement is too barline-like.

`custom-single-v1` supports:

- `lineWidth`
- `staffOffset`
- `xShift`
- `color`

`custom-double-v1` supports:

- `lineWidth`
- `lineGap`
- `staffOffset`
- `xShift`
- `color`

The defaults are intentionally conservative so the custom brace can be reused in multiple score layouts without requiring every template to define a full option object.

### Example: Use Native VexFlow Brace

```js
const group = {
  id: 'piano-native',
  startStaffIndex: 0,
  endStaffIndex: 1,
  connectorType: 'BRACE',
  connectorVariant: 'native',
  connectorOptions: {},
}
```

### Example: Use `custom-brace-v1` for a Narrow Piano Brace

```js
const group = {
  id: 'piano-custom',
  startStaffIndex: 0,
  endStaffIndex: 1,
  connectorType: 'BRACE',
  connectorVariant: 'custom-brace-v1',
  connectorOptions: {
    width: 6,
    lineWidth: 1.4,
    flare: 0.82,
    waist: 0.12,
    inset: 2,
  },
}
```

### Example: Use the Same Brace Variant with Different Settings

```js
const pianoGroup = {
  id: 'large-orchestra-piano',
  startStaffIndex: 21,
  endStaffIndex: 22,
  connectorType: 'BRACE',
  connectorVariant: 'custom-brace-v1',
  connectorOptions: { width: 6 },
  name: 'Piano',
  showGroupName: true,
}

const harpGroup = {
  id: 'large-orchestra-harp-1',
  startStaffIndex: 17,
  endStaffIndex: 18,
  connectorType: 'BRACE',
  connectorVariant: 'custom-brace-v1',
  connectorOptions: { width: 8, flare: 0.82, waist: 0.12 },
  name: 'Harp 1',
  showGroupName: true,
}
```

The important point is that the renderer is reusable while each group can keep its own geometry.

### Example: Register Another Custom Connector Variant

The connector system is not limited to `custom-brace-v1`. New variants can be registered at runtime.

```js
import {
  registerConnectorRenderer,
  createConnectorRenderer,
} from './src/utils/connectors.js'

class ThinBracketRenderer {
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

registerConnectorRenderer('thin-bracket-v1', ThinBracketRenderer)
```

Then a group can use:

```js
{
  connectorType: 'BRACKET',
  connectorVariant: 'thin-bracket-v1',
  connectorOptions: { lineWidth: 1.5 }
}
```

### Example: Use a Custom Double Vertical Line

```js
const choirDivider = {
  id: 'choir-divider',
  startStaffIndex: 0,
  endStaffIndex: 1,
  connectorType: 'DOUBLE',
  connectorVariant: 'custom-double-v1',
  connectorOptions: {
    lineWidth: 2.35,
    lineGap: 2.35,
    staffOffset: 6,
  },
}
```

## Staff And Group Naming

The name-rendering model now separates:

- instrument labels from group labels
- full names from abbreviated names
- visibility flags from the actual display mode (`full`, `abbreviated`, `auto`)

### Staff Fields

Each staff can carry:

- `fullName`
- `abbreviation`
- `showFullName`
- `showAbbreviatedName`
- `gapAfter`

### Group Fields

Each group can carry:

- `name`
- `abbreviation`
- `showGroupFullName`
- `showGroupAbbreviatedName`
- `fontSize`
- `textStyles`
- `spaceAfter`

The render logic now resolves name visibility by display mode:

- first systems can show full names
- repeated systems can switch to abbreviations
- staff/group abbreviations can be independently hidden

### Relative Placement

Instrument names are positioned from their own rendered staff and any enclosing connector geometry. Group names are positioned from the connector they belong to. This matters because indentation and connector offsets now pull names along automatically.

## Gap Model

The spacing model has been reshaped so people can configure it more easily.

### Human-Facing Fields

- `staves[].gapAfter` for explicit space after one staff
- `groups[].spaceAfter` for explicit space after a bracket/brace group

### Internal Fallback

`layout.customStaffGaps` still exists for backward compatibility with older saved presets and legacy built-in data, but it is no longer the preferred authoring format.

### Precedence

When the layout engine compiles spacing:

1. `staff.gapAfter` wins
2. then `group.spaceAfter`
3. then legacy `layout.customStaffGaps`
4. then automatic spacing fills the remaining space

This also applies in spread mode, which now preserves explicit spacing rather than wiping it out.

### Can This Be Reused in a Plain HTML Site with VexFlow?

Yes. The connector abstraction is app code, not a modification to VexFlow itself. You can copy the connector module into any site that already uses VexFlow, then create and draw the custom connector next to normal VexFlow staves.

Here is a minimal standalone example using a module script:

```html
<!doctype html>
<html lang="en">
  <body>
    <canvas id="score" width="700" height="280"></canvas>

    <script type="module">
      import { Renderer, Stave } from 'https://cdn.jsdelivr.net/npm/vexflow@5.0.0/build/esm/entry/vexflow.js'
      import { createConnectorRenderer } from './connectors.js'

      const canvas = document.getElementById('score')
      const renderer = new Renderer(canvas, Renderer.Backends.CANVAS)
      const context = renderer.getContext()

      const topStave = new Stave(80, 40, 500, { spacingBetweenLinesPx: 10 })
      const bottomStave = new Stave(80, 140, 500, { spacingBetweenLinesPx: 10 })

      topStave.setContext(context).draw()
      bottomStave.setContext(context).draw()

      const brace = createConnectorRenderer({
        connectorType: 'BRACE',
        connectorVariant: 'custom-brace-v1',
        connectorOptions: {
          width: 8,
          lineWidth: 1.4,
          flare: 0.82,
          waist: 0.12,
        },
        topStave,
        bottomStave,
      })

      brace.setContext(context).draw()
    </script>
  </body>
</html>
```

The only requirement is that your `connectors.js` file exports the same registry and `custom-brace-v1` implementation. It does not depend on Vue. The Vue app only provides the data flow that chooses which connector to draw.

## Related Docs

- [`AGENTS.md`](AGENTS.md)
- [`FEATURES.md`](FEATURES.md)
- [`Knowledgebase.md`](Knowledgebase.md)
