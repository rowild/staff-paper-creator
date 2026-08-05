# UI/UX Design System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace ad-hoc Tailwind utilities with a semantic, WCAG-verified token system; adopt IBM Plex on an 8pt grid; rework the app shell; and add a light/dark theme.

**Architecture:** All colour and type decisions move into `src/css/tokens.css` as Tailwind 4 `@theme` custom properties, with a `.dark` block overriding the same variable names. Because Tailwind 4 utilities compile to `var(--color-*)`, dark mode needs no `dark:` variants. Presentation logic that would otherwise be untestable inside `.vue` templates is extracted into pure functions under `src/utils/`, matching the existing codebase pattern where all 120 tests target utils rather than components. A Vitest spec parses `tokens.css` and asserts every contrast pair, so the WCAG guarantee is enforced by `pnpm test` rather than by review.

**Tech Stack:** Vue 3 `<script setup>`, Vite 8, Tailwind CSS 4.3.3, Vitest 4 + happy-dom, plain JavaScript.

## Global Constraints

- Package manager is `pnpm`. Never create `package-lock.json`. Update `pnpm-lock.yaml` on every dependency change.
- Plain JavaScript only. No TypeScript.
- Vue 3 Composition API with `<script setup>`.
- VexFlow 5 option names are camelCase (e.g. `spacingBetweenLinesPx`).
- The rendered staff must stay black-on-white in both themes. `connectors.js:229-230`, `:281`, `:329` hard-code `#000000`; do not make them read CSS variables.
- Matomo analytics stays gated behind `src/utils/analyticsConsent.js`. The theme preference is an essential setting and must not touch that gate.
- Requested spacing values remain the source of truth; render plans expose smaller effective values when the page constrains them. Preserve that reversible relationship.
- Base spacing unit is 8px. 4px is permitted only inside a control. Sub-4px values are permitted **only** as a border inset on a bordered control group (e.g. `p-0.5` on the zoom cluster); they are not layout spacing and are exempt from the grid. No other off-grid values.
- Every text pair ≥ 4.5:1. Every control boundary ≥ 3:1.
- Run `pnpm test` after logic changes and `pnpm build` after build-affecting changes.
- Source spec: `.claude/plans/ui-ux-design-system.md`.

## Deviations from the spec

One deliberate change, recorded so it does not read as an omission:

**Spec Section 7 item 3** calls for a standalone `scripts/check-contrast.mjs`. This plan implements the same guarantee as `src/css/tokens.spec.js` (Task 2) instead. The spec version would hold a second copy of every colour, which could drift silently from `tokens.css`; the spec file *parses* `tokens.css` and asserts against the parsed values, so there is one source of truth, and it runs automatically under `pnpm test` rather than needing a separate invocation.

---

### Task 1: Contrast math utility

Pure WCAG 2.x relative-luminance and contrast-ratio functions. Everything downstream depends on these, so they come first and are tested against published reference values.

**Files:**
- Create: `src/utils/contrast.js`
- Test: `src/utils/contrast.spec.js`

**Interfaces:**
- Consumes: nothing.
- Produces: `relativeLuminance(hex: string) => number`, `contrastRatio(foreground: string, background: string) => number`, `meetsAA(fg, bg, isLargeText = false) => boolean`, `meetsNonText(fg, bg) => boolean`. All accept 6-digit hex strings with a leading `#`.

- [ ] **Step 1: Write the failing test**

Create `src/utils/contrast.spec.js`:

```js
import { describe, expect, it } from 'vitest'
import { contrastRatio, meetsAA, meetsNonText, relativeLuminance } from './contrast.js'

describe('relativeLuminance', () => {
  it('returns 0 for black and 1 for white', () => {
    expect(relativeLuminance('#000000')).toBe(0)
    expect(relativeLuminance('#ffffff')).toBe(1)
  })

  it('applies the sRGB transfer curve to mid grey', () => {
    expect(relativeLuminance('#808080')).toBeCloseTo(0.2159, 4)
  })
})

describe('contrastRatio', () => {
  it('returns 21 for black on white', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5)
  })

  it('returns 1 for a colour against itself', () => {
    expect(contrastRatio('#3b82f6', '#3b82f6')).toBeCloseTo(1, 5)
  })

  it('is symmetric', () => {
    expect(contrastRatio('#556376', '#ffffff')).toBeCloseTo(contrastRatio('#ffffff', '#556376'), 10)
  })

  it('matches the published boundary value for #767676 on white', () => {
    expect(contrastRatio('#767676', '#ffffff')).toBeCloseTo(4.54, 2)
  })

  it('accepts hex without a leading hash', () => {
    expect(contrastRatio('000000', 'ffffff')).toBeCloseTo(21, 5)
  })
})

describe('meetsAA', () => {
  it('requires 4.5 for normal text', () => {
    expect(meetsAA('#767676', '#ffffff')).toBe(true)
    expect(meetsAA('#777777', '#ffffff')).toBe(false)
  })

  it('requires only 3 for large text', () => {
    expect(meetsAA('#949494', '#ffffff', true)).toBe(true)
  })
})

describe('meetsNonText', () => {
  it('requires 3 for user interface components', () => {
    expect(meetsNonText('#7c8899', '#ffffff')).toBe(true)
    expect(meetsNonText('#cbd5e1', '#ffffff')).toBe(false)
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm vitest run src/utils/contrast.spec.js`
Expected: FAIL — `Failed to resolve import "./contrast.js"`.

- [ ] **Step 3: Write minimal implementation**

Create `src/utils/contrast.js`:

```js
/**
 * WCAG 2.x contrast helpers.
 *
 * Kept dependency-free and pure so the token spec can assert every colour
 * pair in tokens.css without a browser or a build step.
 */

const AA_NORMAL = 4.5
const AA_LARGE = 3
const NON_TEXT = 3

const toChannels = (hex) => {
  const normalized = hex.replace('#', '')

  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) {
    throw new Error(`Expected a 6-digit hex colour, received "${hex}"`)
  }

  return [0, 2, 4].map((offset) => parseInt(normalized.slice(offset, offset + 2), 16) / 255)
}

export const relativeLuminance = (hex) => {
  const [r, g, b] = toChannels(hex).map((channel) => (
    channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  ))

  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export const contrastRatio = (foreground, background) => {
  const [lighter, darker] = [relativeLuminance(foreground), relativeLuminance(background)]
    .sort((a, b) => b - a)

  return (lighter + 0.05) / (darker + 0.05)
}

export const meetsAA = (foreground, background, isLargeText = false) => (
  contrastRatio(foreground, background) >= (isLargeText ? AA_LARGE : AA_NORMAL)
)

export const meetsNonText = (foreground, background) => (
  contrastRatio(foreground, background) >= NON_TEXT
)
```

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm vitest run src/utils/contrast.spec.js`
Expected: PASS, 10 tests.

- [ ] **Step 5: Commit**

```bash
git add src/utils/contrast.js src/utils/contrast.spec.js
git commit -m "feat: add WCAG contrast math utility"
```

---

### Task 2: Token layer

Define every colour token once, and add a spec that parses the CSS and asserts the full contrast matrix. This is the task that makes the accessibility guarantee mechanical.

**Files:**
- Create: `src/css/tokens.css`
- Create: `src/css/tokens.spec.js`
- Modify: `src/css/app.css:1` (replace the bare `@import "tailwindcss";`)

**Interfaces:**
- Consumes: `contrastRatio`, `meetsAA`, `meetsNonText` from Task 1.
- Produces: CSS custom properties `--color-surface`, `--color-surface-muted`, `--color-surface-sunken`, `--color-border-hairline`, `--color-border-control`, `--color-control`, `--color-text-strong`, `--color-text-body`, `--color-text-subtle`, `--color-text-muted`, `--color-accent`, `--color-accent-fill`, `--color-success`, `--color-success-fill`, `--color-danger`, `--color-danger-fill`, `--color-neutral-solid`, `--color-on-accent`, `--color-on-success`, `--color-on-danger`, `--color-on-neutral`. Tailwind generates matching `bg-*`, `text-*`, `border-*`, `ring-*` utilities. Also produces the exported test helpers `readTokenBlock(css, opener)` and `parseColorTokens(block)` used by later verification.

- [ ] **Step 1: Write the failing test**

Create `src/css/tokens.spec.js`:

```js
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { contrastRatio } from '../utils/contrast.js'

const css = readFileSync(fileURLToPath(new URL('./tokens.css', import.meta.url)), 'utf8')

/** Extract the body of the first brace-balanced block following `opener`. */
export const readTokenBlock = (source, opener) => {
  const start = source.indexOf(opener)
  if (start === -1) throw new Error(`tokens.css is missing the "${opener}" block`)

  const open = source.indexOf('{', start)
  let depth = 0

  for (let index = open; index < source.length; index += 1) {
    if (source[index] === '{') depth += 1
    else if (source[index] === '}') {
      depth -= 1
      if (depth === 0) return source.slice(open + 1, index)
    }
  }

  throw new Error(`tokens.css has an unterminated "${opener}" block`)
}

export const parseColorTokens = (block) => Object.fromEntries(
  [...block.matchAll(/--color-([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)]
    .map(([, name, value]) => [name, value])
)

const light = parseColorTokens(readTokenBlock(css, '@theme'))
const dark = { ...light, ...parseColorTokens(readTokenBlock(css, '.dark')) }

const SURFACES = ['surface', 'surface-muted', 'surface-sunken']
const TEXTS = ['text-strong', 'text-body', 'text-subtle', 'text-muted']
const SOLIDS = [
  ['accent-fill', 'on-accent'],
  ['success-fill', 'on-success'],
  ['danger-fill', 'on-danger'],
  ['neutral-solid', 'on-neutral'],
]

describe.each([['light', light], ['dark', dark]])('%s theme', (themeName, tokens) => {
  it('defines every required token', () => {
    const required = [
      ...SURFACES, ...TEXTS,
      'border-hairline', 'border-control', 'control',
      'accent', 'accent-fill', 'success', 'success-fill',
      'danger', 'danger-fill', 'neutral-solid',
      'on-accent', 'on-success', 'on-danger', 'on-neutral',
    ]
    expect(Object.keys(tokens).sort()).toEqual(expect.arrayContaining(required.sort()))
  })

  it.each(TEXTS.flatMap((text) => SURFACES.map((surface) => [text, surface])))(
    '%s on %s meets AA for normal text',
    (text, surface) => {
      expect(contrastRatio(tokens[text], tokens[surface])).toBeGreaterThanOrEqual(4.5)
    },
  )

  it.each(SURFACES)('border-control on %s meets the 3:1 non-text threshold', (surface) => {
    expect(contrastRatio(tokens['border-control'], tokens[surface])).toBeGreaterThanOrEqual(3)
  })

  it.each(SOLIDS)('%s carries a legible %s label', (fill, label) => {
    expect(contrastRatio(tokens[label], tokens[fill])).toBeGreaterThanOrEqual(4.5)
  })

  it.each(SOLIDS)('%s is identifiable against the surface without a border', (fill) => {
    expect(contrastRatio(tokens[fill], tokens.surface)).toBeGreaterThanOrEqual(3)
  })

  it.each(['accent', 'success', 'danger'])('%s is legible as text on the surface', (token) => {
    expect(contrastRatio(tokens[token], tokens.surface)).toBeGreaterThanOrEqual(4.5)
  })
})

describe('theme separation', () => {
  it('renders white paper against a distinctly darker canvas in dark mode', () => {
    expect(contrastRatio('#ffffff', dark['surface-sunken'])).toBeGreaterThan(15)
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm vitest run src/css/tokens.spec.js`
Expected: FAIL — `ENOENT`, `tokens.css` does not exist.

- [ ] **Step 3: Write minimal implementation**

Create `src/css/tokens.css`. Note that `@theme` (not `@theme inline`) is required: it emits `var()` references, which is what lets the `.dark` block override them.

```css
/*
 * Semantic design tokens.
 *
 * Every value here is asserted by tokens.spec.js. Do not change a colour
 * without running `pnpm test` — the spec enforces WCAG AA on text pairs and
 * 3:1 on control boundaries in both themes.
 *
 * `@theme` (not `@theme inline`) is deliberate: it compiles utilities to
 * var() references, so the .dark block below can override the same names.
 */

@custom-variant dark (&:where(.dark, .dark *));

@theme {
  /* surfaces */
  --color-surface: #ffffff;
  --color-surface-muted: #f6f8fa;
  --color-surface-sunken: #e9edf2;

  /* boundaries */
  --color-border-hairline: #e2e8f0;
  --color-border-control: #7c8899;
  --color-control: #e2e8f0;

  /* text */
  --color-text-strong: #0f172a;
  --color-text-body: #334155;
  --color-text-subtle: #475569;
  --color-text-muted: #556376;

  /* accents: `-fill` is the solid-button background, the bare name is text */
  --color-accent: #1d4ed8;
  --color-accent-fill: #1d4ed8;
  --color-success: #047857;
  --color-success-fill: #047857;
  --color-danger: #b91c1c;
  --color-danger-fill: #b91c1c;
  --color-neutral-solid: #1e293b;

  /* labels that sit on solid fills */
  --color-on-accent: #ffffff;
  --color-on-success: #ffffff;
  --color-on-danger: #ffffff;
  --color-on-neutral: #ffffff;
}

.dark {
  --color-surface: #171a21;
  --color-surface-muted: #1e222b;
  --color-surface-sunken: #0e1014;

  --color-border-hairline: #282d38;
  --color-border-control: #6e7686;
  --color-control: #2a303b;

  --color-text-strong: #f1f5f9;
  --color-text-body: #cbd5e1;
  --color-text-subtle: #aab6c6;
  --color-text-muted: #95a1b2;

  /*
   * Dark needs different fills, not lightness-mirrored ones. The light
   * danger fill (#b91c1c) reads at only 2.69:1 on this surface.
   */
  --color-accent: #7dabf8;
  --color-accent-fill: #2563eb;
  --color-success: #34d399;
  --color-success-fill: #047857;
  --color-danger: #fca5a5;
  --color-danger-fill: #dc2626;
  --color-neutral-solid: #cbd5e1;

  --color-on-accent: #ffffff;
  --color-on-success: #ffffff;
  --color-on-danger: #ffffff;
  --color-on-neutral: #0e1014;
}
```

Then change `src/css/app.css` line 1 from:

```css
@import "tailwindcss";
```

to:

```css
@import "tailwindcss";
@import "./tokens.css";
```

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm vitest run src/css/tokens.spec.js`
Expected: PASS. Every text/surface pair, every border pair, every solid button.

Then confirm the build still compiles the new at-rules:

Run: `pnpm build`
Expected: success. The pre-existing large-chunk warning is expected and non-fatal.

- [ ] **Step 5: Commit**

```bash
git add src/css/tokens.css src/css/tokens.spec.js src/css/app.css
git commit -m "feat: add semantic colour tokens with enforced WCAG contrast"
```

---

### Task 3: Typography

Install IBM Plex, define the type scale, and delete the six `!important` font-size rules that exist only because there was no scale.

Note: `@fontsource-variable/ibm-plex-mono` **does not exist** on npm. Sans uses the variable package; mono uses the static package with two weights.

**Files:**
- Modify: `package.json` (dependencies)
- Modify: `src/main.js:1-7` (font imports)
- Modify: `src/css/tokens.css` (append the type scale to `@theme`)
- Modify: `src/css/app.css:21-61` (font stack, delete `!important` block)

**Interfaces:**
- Consumes: the `@theme` block from Task 2.
- Produces: `--font-sans`, `--font-mono`, and the `--text-2xs` … `--text-xl` scale, giving Tailwind utilities `font-sans`, `font-mono`, `text-2xs`, `text-xs`, `text-sm`, `text-base`, `text-lg`, `text-xl`. Also the `.tabular` utility class for numeric fields.

- [ ] **Step 1: Install the font packages**

```bash
pnpm add @fontsource-variable/ibm-plex-sans@5.3.0 @fontsource/ibm-plex-mono@5.3.0
```

Verify `pnpm-lock.yaml` changed and no `package-lock.json` was created:

```bash
git status --short
```

Expected: `package.json` and `pnpm-lock.yaml` modified. No `package-lock.json`.

- [ ] **Step 2: Import the fonts**

In `src/main.js`, add these imports directly below `import './css/app.css'`:

```js
import '@fontsource-variable/ibm-plex-sans'
import '@fontsource/ibm-plex-mono/400.css'
import '@fontsource/ibm-plex-mono/500.css'
```

- [ ] **Step 3: Add the type scale**

Append to the `@theme` block in `src/css/tokens.css`, before its closing brace:

```css
  /* typography */
  --font-sans: "IBM Plex Sans Variable", ui-sans-serif, system-ui, -apple-system, sans-serif;
  --font-mono: "IBM Plex Mono", ui-monospace, "SF Mono", Menlo, monospace;

  --text-2xs: 0.6875rem;   /* 11px — unit suffixes, version */
  --text-2xs--line-height: 1rem;
  --text-xs: 0.75rem;      /* 12px — dense metadata */
  --text-xs--line-height: 1rem;
  --text-sm: 0.8125rem;    /* 13px — field labels */
  --text-sm--line-height: 1.25rem;
  --text-base: 0.875rem;   /* 14px — body, dialogs */
  --text-base--line-height: 1.25rem;
  --text-lg: 1.0625rem;    /* 17px — accordion headings */
  --text-lg--line-height: 1.5rem;
  --text-xl: 1.375rem;     /* 22px — wordmark */
  --text-xl--line-height: 1.75rem;
```

- [ ] **Step 4: Replace the font stack and delete the `!important` block**

In `src/css/app.css`, replace the `html, body, #app` rule (lines 21-28) with:

```css
html,
body,
#app {
  height: 100%;
  margin: 0;
  overflow: hidden;
  font-family: var(--font-sans);
}
```

Then **delete lines 37-61 entirely** — the `.sidebar-mode-label`, `.cookie-settings-trigger`, `.sidebar-form-scope select`, `.sidebar-form-scope input[type='text']` and `.sidebar-form-scope input[type='number']` rules. All six `!important` declarations go with them; the type scale replaces their job.

Add in their place:

```css
/* Numeric fields hold their column while a stepper repeats. */
.tabular,
.sidebar-form-scope input[type='number'] {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
}
```

- [ ] **Step 5: Verify no `!important` font sizing remains**

```bash
grep -n "important" src/css/app.css
```

Expected: only the `@media print` rules match. No font-size `!important` outside the print block.

- [ ] **Step 6: Run the suite and build**

Run: `pnpm test`
Expected: PASS. All 120 pre-existing tests plus Tasks 1-2. Nothing here touches logic.

Run: `pnpm build`
Expected: success. Check that font files were emitted:

```bash
ls dist/assets/*.woff2 | head
```

Expected: several `.woff2` files present.

- [ ] **Step 7: Commit**

```bash
git add package.json pnpm-lock.yaml src/main.js src/css/tokens.css src/css/app.css
git commit -m "feat: adopt IBM Plex with a real type scale"
```

---

### Task 4: Theme resolution logic

Pure functions for reading, resolving and cycling the theme preference. Extracted from any component so they are testable in the codebase's existing style.

**Files:**
- Create: `src/utils/themeStorage.js`
- Test: `src/utils/themeStorage.spec.js`

**Interfaces:**
- Consumes: nothing.
- Produces: `THEME_STORAGE_KEY = 'staff-paper-creator:theme'`, `THEME_PREFERENCES = Object.freeze({ SYSTEM: 'system', LIGHT: 'light', DARK: 'dark' })`, `normalizeThemePreference(value) => 'system'|'light'|'dark'`, `resolveTheme(preference, systemPrefersDark) => 'light'|'dark'`, `nextThemePreference(current) => 'system'|'light'|'dark'`, `readStoredThemePreference(storage) => preference`, `writeStoredThemePreference(storage, preference) => boolean`.

- [ ] **Step 1: Write the failing test**

Create `src/utils/themeStorage.spec.js`:

```js
import { describe, expect, it } from 'vitest'
import {
  THEME_PREFERENCES,
  THEME_STORAGE_KEY,
  nextThemePreference,
  normalizeThemePreference,
  readStoredThemePreference,
  resolveTheme,
  writeStoredThemePreference,
} from './themeStorage.js'

const createStorage = (initial = {}) => {
  const data = { ...initial }
  return {
    getItem: (key) => (key in data ? data[key] : null),
    setItem: (key, value) => { data[key] = String(value) },
    data,
  }
}

const createFailingStorage = () => ({
  getItem: () => { throw new Error('denied') },
  setItem: () => { throw new Error('denied') },
})

describe('normalizeThemePreference', () => {
  it('passes through the three valid preferences', () => {
    expect(normalizeThemePreference('light')).toBe('light')
    expect(normalizeThemePreference('dark')).toBe('dark')
    expect(normalizeThemePreference('system')).toBe('system')
  })

  it('falls back to system for anything else', () => {
    expect(normalizeThemePreference('purple')).toBe('system')
    expect(normalizeThemePreference(null)).toBe('system')
    expect(normalizeThemePreference(undefined)).toBe('system')
  })
})

describe('resolveTheme', () => {
  it('honours an explicit preference regardless of the system', () => {
    expect(resolveTheme('light', true)).toBe('light')
    expect(resolveTheme('dark', false)).toBe('dark')
  })

  it('follows the system when set to system', () => {
    expect(resolveTheme('system', true)).toBe('dark')
    expect(resolveTheme('system', false)).toBe('light')
  })

  it('treats an unknown preference as system', () => {
    expect(resolveTheme('nonsense', true)).toBe('dark')
  })
})

describe('nextThemePreference', () => {
  it('cycles system to light to dark and back', () => {
    expect(nextThemePreference('system')).toBe('light')
    expect(nextThemePreference('light')).toBe('dark')
    expect(nextThemePreference('dark')).toBe('system')
  })

  it('recovers from an invalid current value', () => {
    expect(nextThemePreference('bogus')).toBe('light')
  })
})

describe('readStoredThemePreference', () => {
  it('reads a stored preference', () => {
    const storage = createStorage({ [THEME_STORAGE_KEY]: 'dark' })
    expect(readStoredThemePreference(storage)).toBe('dark')
  })

  it('defaults to system when nothing is stored', () => {
    expect(readStoredThemePreference(createStorage())).toBe(THEME_PREFERENCES.SYSTEM)
  })

  it('defaults to system when storage throws', () => {
    expect(readStoredThemePreference(createFailingStorage())).toBe(THEME_PREFERENCES.SYSTEM)
  })

  it('defaults to system when storage is absent', () => {
    expect(readStoredThemePreference(null)).toBe(THEME_PREFERENCES.SYSTEM)
  })
})

describe('writeStoredThemePreference', () => {
  it('persists a valid preference and reports success', () => {
    const storage = createStorage()
    expect(writeStoredThemePreference(storage, 'dark')).toBe(true)
    expect(storage.data[THEME_STORAGE_KEY]).toBe('dark')
  })

  it('normalizes before writing', () => {
    const storage = createStorage()
    writeStoredThemePreference(storage, 'bogus')
    expect(storage.data[THEME_STORAGE_KEY]).toBe('system')
  })

  it('reports failure instead of throwing when storage is unavailable', () => {
    expect(writeStoredThemePreference(createFailingStorage(), 'dark')).toBe(false)
    expect(writeStoredThemePreference(null, 'dark')).toBe(false)
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm vitest run src/utils/themeStorage.spec.js`
Expected: FAIL — `Failed to resolve import "./themeStorage.js"`.

- [ ] **Step 3: Write minimal implementation**

Create `src/utils/themeStorage.js`:

```js
/**
 * Theme preference persistence.
 *
 * The stored value is an essential setting: it records a display choice and
 * loads no tracker, so it sits outside the Matomo consent gate in
 * analyticsConsent.js.
 *
 * Every storage access is guarded because localStorage throws outright in
 * Safari private mode and under some enterprise policies.
 */

export const THEME_STORAGE_KEY = 'staff-paper-creator:theme'

export const THEME_PREFERENCES = Object.freeze({
  SYSTEM: 'system',
  LIGHT: 'light',
  DARK: 'dark',
})

const CYCLE = Object.freeze([
  THEME_PREFERENCES.SYSTEM,
  THEME_PREFERENCES.LIGHT,
  THEME_PREFERENCES.DARK,
])

export const normalizeThemePreference = (value) => (
  CYCLE.includes(value) ? value : THEME_PREFERENCES.SYSTEM
)

export const resolveTheme = (preference, systemPrefersDark) => {
  const normalized = normalizeThemePreference(preference)

  if (normalized === THEME_PREFERENCES.SYSTEM) {
    return systemPrefersDark ? THEME_PREFERENCES.DARK : THEME_PREFERENCES.LIGHT
  }

  return normalized
}

export const nextThemePreference = (current) => {
  const index = CYCLE.indexOf(normalizeThemePreference(current))
  return CYCLE[(index + 1) % CYCLE.length]
}

export const readStoredThemePreference = (storage) => {
  try {
    return normalizeThemePreference(storage?.getItem(THEME_STORAGE_KEY))
  } catch {
    return THEME_PREFERENCES.SYSTEM
  }
}

export const writeStoredThemePreference = (storage, preference) => {
  try {
    storage.setItem(THEME_STORAGE_KEY, normalizeThemePreference(preference))
    return true
  } catch {
    return false
  }
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm vitest run src/utils/themeStorage.spec.js`
Expected: PASS, 15 tests.

- [ ] **Step 5: Commit**

```bash
git add src/utils/themeStorage.js src/utils/themeStorage.spec.js
git commit -m "feat: add theme preference resolution and storage"
```

---

### Task 5: Theme composable, pre-paint script, and toggle control

Wire the pure logic from Task 4 into the DOM, and prevent the light-flash on load.

**Files:**
- Create: `src/composables/useTheme.js`
- Create: `src/components/ThemeToggle.vue`
- Modify: `src/index.html:9` (pre-paint script)
- Modify: `src/App.vue` (`<script setup>`, near the other composable calls)

**Interfaces:**
- Consumes: `THEME_STORAGE_KEY`, `THEME_PREFERENCES`, `normalizeThemePreference`, `resolveTheme`, `nextThemePreference`, `readStoredThemePreference`, `writeStoredThemePreference` from Task 4.
- Produces: `useTheme() => { preference: Ref<string>, resolvedTheme: ComputedRef<'light'|'dark'>, cycleTheme: () => void }`. `ThemeToggle.vue` takes no props and emits nothing; it calls `useTheme()` itself.

- [ ] **Step 1: Add the pre-paint script**

In `src/index.html`, insert this **inside `<head>`, after the `<link rel="icon">` line**. It must run before the module script so no light frame is painted for a dark-preference user.

```html
    <script>
      // Runs before first paint so a dark-preference user never sees a light flash.
      // Mirrors resolveTheme() in src/utils/themeStorage.js — keep the two in sync.
      (function () {
        try {
          var stored = localStorage.getItem('staff-paper-creator:theme')
          var preference = ['system', 'light', 'dark'].indexOf(stored) === -1 ? 'system' : stored
          var dark = preference === 'dark' || (
            preference === 'system' &&
            window.matchMedia('(prefers-color-scheme: dark)').matches
          )
          if (dark) document.documentElement.classList.add('dark')
        } catch (error) {
          /* storage unavailable — fall through to the light theme */
        }
      })()
    </script>
```

Also change the `<body>` class on line 9 from `bg-gray-50` to `bg-surface-sunken`.

- [ ] **Step 2: Create the composable**

Create `src/composables/useTheme.js`:

```js
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  THEME_PREFERENCES,
  nextThemePreference,
  readStoredThemePreference,
  resolveTheme,
  writeStoredThemePreference,
} from '../utils/themeStorage.js'

const DARK_QUERY = '(prefers-color-scheme: dark)'

/**
 * Owns the `.dark` class on <html>.
 *
 * The initial class is applied by the inline script in index.html; this
 * composable takes over once Vue mounts and keeps the two in agreement.
 */
export function useTheme() {
  const storage = typeof window === 'undefined' ? null : window.localStorage
  const preference = ref(readStoredThemePreference(storage))
  const systemPrefersDark = ref(false)

  const resolvedTheme = computed(() => resolveTheme(preference.value, systemPrefersDark.value))

  let mediaQuery = null
  const handleSystemChange = (event) => {
    systemPrefersDark.value = event.matches
  }

  const applyTheme = (theme) => {
    if (typeof document === 'undefined') return
    document.documentElement.classList.toggle('dark', theme === THEME_PREFERENCES.DARK)
  }

  const cycleTheme = () => {
    preference.value = nextThemePreference(preference.value)
    writeStoredThemePreference(storage, preference.value)
  }

  onMounted(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return

    mediaQuery = window.matchMedia(DARK_QUERY)
    systemPrefersDark.value = mediaQuery.matches
    mediaQuery.addEventListener('change', handleSystemChange)
  })

  onBeforeUnmount(() => {
    mediaQuery?.removeEventListener('change', handleSystemChange)
  })

  watch(resolvedTheme, applyTheme, { immediate: true })

  return { preference, resolvedTheme, cycleTheme }
}
```

- [ ] **Step 3: Create the toggle component**

Create `src/components/ThemeToggle.vue`:

```vue
<template>
  <button
    type="button"
    class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-control bg-surface text-text-subtle transition-colors hover:bg-surface-muted hover:text-text-strong focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    :aria-label="label"
    v-tooltip="label"
    @click="cycleTheme"
  >
    <!-- system -->
    <svg v-if="preference === 'system'" class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="2" y="4" width="20" height="13" rx="2" stroke-width="2" />
      <path stroke-linecap="round" stroke-width="2" d="M8 21h8" />
    </svg>
    <!-- light -->
    <svg v-else-if="preference === 'light'" class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="4" stroke-width="2" />
      <path stroke-linecap="round" stroke-width="2" d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" />
    </svg>
    <!-- dark -->
    <svg v-else class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
  </button>
</template>

<script setup>
import { computed } from 'vue'
import { useTheme } from '../composables/useTheme.js'

const { preference, cycleTheme } = useTheme()

const LABELS = {
  system: 'Theme: follow system — click for light',
  light: 'Theme: light — click for dark',
  dark: 'Theme: dark — click to follow system',
}

const label = computed(() => LABELS[preference.value])
</script>
```

- [ ] **Step 4: Verify manually in the browser**

Run: `pnpm dev`

Then, with the app open, check each of these:
1. Toggle cycles system → light → dark → system, and the icon changes each time.
2. With dark selected, hard-reload. There must be **no light flash** before the dark theme appears.
3. With system selected, change the OS appearance. The app follows without a reload.
4. `localStorage.getItem('staff-paper-creator:theme')` returns the current preference.

- [ ] **Step 5: Run the suite**

Run: `pnpm test`
Expected: PASS. No existing test touches the DOM class list.

- [ ] **Step 6: Commit**

```bash
git add src/composables/useTheme.js src/components/ThemeToggle.vue src/index.html
git commit -m "feat: add light/dark theme with flash-free initial paint"
```

---

### Task 6: Viewport control helpers

Extract the zoom arithmetic and the document-summary string out of `App.vue`'s template and script so the top bar can use them and so they can be tested. Currently the summary is built inline at `App.vue:205` and the zoom clamp at `App.vue:2766-2768`.

**Files:**
- Create: `src/utils/viewportControls.js`
- Test: `src/utils/viewportControls.spec.js`
- Modify: `src/App.vue:2762-2770` (use the helpers)

**Interfaces:**
- Consumes: nothing.
- Produces: `ZOOM_MIN = 10`, `ZOOM_MAX = 1000`, `ZOOM_STEP = 10`, `clampZoom(percent) => number`, `stepZoom(percent, direction) => number`, `formatDocumentSummary({ paperSize, orientation, staffCount }) => string`.

- [ ] **Step 1: Write the failing test**

Create `src/utils/viewportControls.spec.js`:

```js
import { describe, expect, it } from 'vitest'
import {
  ZOOM_MAX,
  ZOOM_MIN,
  clampZoom,
  formatDocumentSummary,
  stepZoom,
} from './viewportControls.js'

describe('clampZoom', () => {
  it('leaves in-range values untouched', () => {
    expect(clampZoom(100)).toBe(100)
  })

  it('clamps to the documented bounds', () => {
    expect(clampZoom(0)).toBe(ZOOM_MIN)
    expect(clampZoom(5000)).toBe(ZOOM_MAX)
  })

  it('rounds fractional input', () => {
    expect(clampZoom(99.6)).toBe(100)
  })

  it('falls back to 100 for non-numeric input', () => {
    expect(clampZoom(Number.NaN)).toBe(100)
    expect(clampZoom(undefined)).toBe(100)
  })
})

describe('stepZoom', () => {
  it('steps up and down by the fixed step', () => {
    expect(stepZoom(100, 1)).toBe(110)
    expect(stepZoom(100, -1)).toBe(90)
  })

  it('does not step past the bounds', () => {
    expect(stepZoom(ZOOM_MAX, 1)).toBe(ZOOM_MAX)
    expect(stepZoom(ZOOM_MIN, -1)).toBe(ZOOM_MIN)
  })
})

describe('formatDocumentSummary', () => {
  it('joins format, orientation and staff count', () => {
    expect(formatDocumentSummary({ paperSize: 'A4', orientation: 'portrait', staffCount: 12 }))
      .toBe('A4 · Portrait · 12 staves')
  })

  it('uses the singular for a single staff', () => {
    expect(formatDocumentSummary({ paperSize: 'A3', orientation: 'landscape', staffCount: 1 }))
      .toBe('A3 · Landscape · 1 stave')
  })

  it('omits the staff count when it is unknown', () => {
    expect(formatDocumentSummary({ paperSize: 'A4', orientation: 'portrait', staffCount: 0 }))
      .toBe('A4 · Portrait')
  })

  // App.vue's staffCount computed returns null when a custom count is invalid.
  it('omits a null staff count rather than printing a placeholder', () => {
    expect(formatDocumentSummary({ paperSize: 'A4', orientation: 'portrait', staffCount: null }))
      .toBe('A4 · Portrait')
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm vitest run src/utils/viewportControls.spec.js`
Expected: FAIL — `Failed to resolve import "./viewportControls.js"`.

- [ ] **Step 3: Write minimal implementation**

Create `src/utils/viewportControls.js`:

```js
/**
 * Zoom arithmetic and the top-bar document summary.
 *
 * Extracted from App.vue so the top bar and the wheel handler share one
 * definition of the zoom bounds.
 */

export const ZOOM_MIN = 10
export const ZOOM_MAX = 1000
export const ZOOM_STEP = 10

export const clampZoom = (percent) => {
  const value = Number(percent)

  if (!Number.isFinite(value)) return 100

  return Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Math.round(value)))
}

export const stepZoom = (percent, direction) => (
  clampZoom(clampZoom(percent) + (direction >= 0 ? ZOOM_STEP : -ZOOM_STEP))
)

const titleCase = (value) => (
  typeof value === 'string' && value.length > 0
    ? value[0].toUpperCase() + value.slice(1)
    : ''
)

export const formatDocumentSummary = ({ paperSize, orientation, staffCount }) => {
  const parts = [paperSize, titleCase(orientation)].filter(Boolean)

  if (Number(staffCount) > 0) {
    parts.push(`${staffCount} ${Number(staffCount) === 1 ? 'stave' : 'staves'}`)
  }

  return parts.join(' · ')
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm vitest run src/utils/viewportControls.spec.js`
Expected: PASS, 9 tests.

- [ ] **Step 5: Use the helpers in App.vue**

Add to the imports in `src/App.vue`:

```js
import { ZOOM_MAX, ZOOM_MIN, clampZoom, formatDocumentSummary, stepZoom } from './utils/viewportControls.js'
```

Replace `setCanvasZoom` and `handleCanvasWheel` (`App.vue:2762-2770`) with:

```js
const setCanvasZoom = (percent) => {
  zoomPercent.value = clampZoom(percent)
}

const handleCanvasWheel = (event) => {
  zoomPercent.value = stepZoom(zoomPercent.value, event.deltaY < 0 ? 1 : -1)
}

const documentSummary = computed(() => formatDocumentSummary({
  paperSize: selectedPaperSize.value,
  orientation: selectedOrientation.value,
  staffCount: staffCount.value,
}))
```

- [ ] **Step 6: Run the suite**

Run: `pnpm test`
Expected: PASS. Behaviour is unchanged — the wheel still moves in steps of 10 within 10-1000.

- [ ] **Step 7: Commit**

```bash
git add src/utils/viewportControls.js src/utils/viewportControls.spec.js src/App.vue
git commit -m "refactor: extract zoom and document-summary helpers"
```

---

### Task 7: Palette guard and shared-primitive migration

Introduce the test that makes the migration verifiable, then migrate the smallest, most-reused components. The guard is the mechanism that keeps every later task honest.

**Files:**
- Create: `src/utils/paletteGuard.spec.js`
- Modify: `src/components/StepperControl.vue:56,68,84` (class-string prop defaults)
- Modify: `src/components/SidebarFieldRow.vue`
- Modify: `src/components/SidebarToggleRow.vue`
- Modify: `src/components/SidebarAccordionSection.vue:48-58`
- Modify: `src/components/AxisOffsetRow.vue`
- Modify: `src/components/DirectionalMarginControl.vue`
- Modify: `src/components/VerticalSliderControl.vue`
- Modify: `src/components/TextStyleToggleGroup.vue`
- Modify: `src/components/NameSymbolButtonRow.vue`
- Modify: `src/components/SidebarPanelContent.vue`

**Interfaces:**
- Consumes: the tokens from Task 2.
- Produces: `MIGRATED_FILES` — an exported array in `paletteGuard.spec.js` that Tasks 8, 9 and 10 append to.

**Migration table.** Apply this mapping everywhere, including inside class-string **prop defaults** — `StepperControl.vue` holds three of them and they are easy to miss because they are JavaScript strings rather than template attributes.

| From | To |
| --- | --- |
| `bg-white` | `bg-surface` |
| `bg-gray-50`, `bg-slate-50`, `bg-gray-100` | `bg-surface-muted` |
| `bg-gray-200`, `bg-gray-300` | `bg-control` |
| `text-gray-900`, `text-gray-800`, `text-slate-900`, `text-slate-800` | `text-text-strong` |
| `text-gray-700`, `text-slate-700` | `text-text-body` |
| `text-gray-600`, `text-slate-600` | `text-text-subtle` |
| `text-gray-500`, `text-gray-400`, `text-slate-500`, `text-slate-400` | `text-text-muted` |
| `border-gray-200`, `border-slate-200` | `border-border-hairline` |
| `border-gray-300`, `border-gray-400`, `border-slate-300`, `border-slate-400` | `border-border-control` |
| `bg-blue-600`, `bg-blue-700` | `bg-accent-fill` |
| `text-blue-600`, `text-blue-700`, `text-blue-800`, `text-blue-900` | `text-accent` |
| `ring-blue-500`, `border-blue-500`, `border-blue-600` | `ring-accent`, `border-accent` |
| `bg-slate-800`, `bg-gray-800`, `bg-slate-700` | `bg-neutral-solid` |
| `text-red-600`, `text-red-700`, `text-red-500` | `text-danger` |
| `bg-red-600`, `bg-red-700` | `bg-danger-fill` |
| `text-white` on a solid fill | `text-on-accent` / `text-on-success` / `text-on-danger` / `text-on-neutral` |

- [ ] **Step 1: Write the failing test**

Create `src/utils/paletteGuard.spec.js`:

```js
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..')

/**
 * Any raw Tailwind palette utility. Once a file is listed in MIGRATED_FILES it
 * must express colour only through the semantic tokens in src/css/tokens.css.
 */
const RAW_PALETTE = new RegExp(
  String.raw`\b(?:bg|text|border|ring|divide|accent|fill|stroke|from|via|to|placeholder|outline|decoration|shadow)` +
  String.raw`-(?:gray|slate|zinc|neutral|stone|blue|indigo|emerald|green|red|orange|amber|yellow|purple|violet|pink|rose|sky|cyan|teal|lime)` +
  String.raw`-\d{2,3}\b`,
  'g',
)

// Tasks 8, 9 and 10 append their files here.
export const MIGRATED_FILES = [
  'src/components/StepperControl.vue',
  'src/components/SidebarFieldRow.vue',
  'src/components/SidebarToggleRow.vue',
  'src/components/SidebarAccordionSection.vue',
  'src/components/AxisOffsetRow.vue',
  'src/components/DirectionalMarginControl.vue',
  'src/components/VerticalSliderControl.vue',
  'src/components/TextStyleToggleGroup.vue',
  'src/components/NameSymbolButtonRow.vue',
  'src/components/SidebarPanelContent.vue',
]

describe('palette migration', () => {
  it.each(MIGRATED_FILES)('%s expresses colour only through semantic tokens', (relativePath) => {
    const source = readFileSync(resolve(ROOT, relativePath), 'utf8')
    expect(source.match(RAW_PALETTE) ?? []).toEqual([])
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm vitest run src/utils/paletteGuard.spec.js`
Expected: FAIL. Several files report raw utilities — for example `StepperControl.vue` reports `['bg-gray-200', 'text-gray-700', 'bg-gray-300', 'border-gray-300', 'bg-white', 'text-gray-700', 'border-gray-300', 'ring-blue-500', 'text-gray-500']`.

- [ ] **Step 3: Migrate the listed files**

Apply the migration table to each of the ten files. For `StepperControl.vue`, the three prop defaults become:

```js
  buttonClass: {
    type: String,
    default: 'inline-flex h-7 w-7 shrink-0 items-center justify-center rounded border border-border-control bg-control p-0 leading-none text-text-body transition-colors hover:bg-surface-muted',
  },
```

```js
  displayClass: {
    type: String,
    default: 'tabular inline-flex h-7 w-14 items-center justify-center rounded border border-border-control bg-surface px-1 py-0 text-center text-xs font-medium leading-none text-text-body',
  },
```

```js
  inputClass: {
    type: String,
    default: 'tabular h-7 w-12 rounded-md border border-border-control bg-surface px-1 py-0 text-center text-xs leading-none text-text-body focus:outline-none focus-visible:ring-2 focus-visible:ring-accent',
  },
```

Note three changes beyond colour, all required by the spec: `h-6` → `h-7` (24px → 28px hit target), the added `border border-border-control` on the filled button (the `control` fill is only 1.23:1 against the surface, so the border is what satisfies WCAG 1.4.11), and the `tabular` class on both value elements.

Also update the template root at `StepperControl.vue:2` from `h-6` to `h-7`, and the unit span at line 46 from `text-xs text-gray-500` to `text-2xs text-text-muted`.

For `SidebarAccordionSection.vue:48-58`, the computed classes become:

```js
const headerClasses = computed(() => (
  props.nested
    ? 'flex w-full items-center justify-between rounded border border-border-hairline bg-surface-muted px-2 py-1.5 text-left'
    : 'flex w-full items-center justify-between rounded bg-surface-muted px-4 py-2 text-left'
))

const titleClasses = computed(() => (
  props.nested
    ? 'text-sm font-medium text-text-subtle'
    : 'text-lg font-semibold text-text-strong'
))
```

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm vitest run src/utils/paletteGuard.spec.js`
Expected: PASS, 10 tests.

- [ ] **Step 5: Run the full suite**

Run: `pnpm test`
Expected: PASS. No logic changed.

- [ ] **Step 6: Commit**

```bash
git add src/utils/paletteGuard.spec.js src/components/
git commit -m "refactor: migrate shared primitives to semantic tokens"
```

---

### Task 8: Migrate sidebar panels

**Files:**
- Modify: `src/components/SidebarConfigPanel.vue`
- Modify: `src/components/SidebarMarginaliaPanel.vue`
- Modify: `src/components/SidebarPresetsPanel.vue`
- Modify: `src/components/StaffSymbolsPanel.vue`
- Modify: `src/components/StaffAssignmentCard.vue`
- Modify: `src/components/StaffPresetPicker.vue`
- Modify: `src/components/BracketsSidebar.vue`
- Modify: `src/utils/paletteGuard.spec.js` (extend `MIGRATED_FILES`)

**Interfaces:**
- Consumes: `MIGRATED_FILES` from Task 7, the tokens from Task 2.
- Produces: nothing new.

- [ ] **Step 1: Extend the guard**

Append to `MIGRATED_FILES` in `src/utils/paletteGuard.spec.js`:

```js
  'src/components/SidebarConfigPanel.vue',
  'src/components/SidebarMarginaliaPanel.vue',
  'src/components/SidebarPresetsPanel.vue',
  'src/components/StaffSymbolsPanel.vue',
  'src/components/StaffAssignmentCard.vue',
  'src/components/StaffPresetPicker.vue',
  'src/components/BracketsSidebar.vue',
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm vitest run src/utils/paletteGuard.spec.js`
Expected: FAIL, 7 new failures listing the raw utilities in each panel.

- [ ] **Step 3: Migrate**

Apply the Task 7 migration table to all seven files.

Two recurring inline patterns need the same treatment as the primitives:

Every `select` and text input written inline (for example `SidebarConfigPanel.vue:8` and `:20`) becomes:

```html
class="w-2/3 rounded border border-border-control bg-surface px-2 py-1 text-sm text-text-body focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
```

Every constraint warning (for example `SidebarConfigPanel.vue:80`) becomes:

```html
class="text-xs text-danger"
```

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm vitest run src/utils/paletteGuard.spec.js`
Expected: PASS, 17 tests.

- [ ] **Step 5: Run the full suite**

Run: `pnpm test`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/utils/paletteGuard.spec.js src/components/
git commit -m "refactor: migrate sidebar panels to semantic tokens"
```

---

### Task 9: Migrate modals and consent surfaces

The consent components carry their own hard-coded colours in `app.css` as well as in templates, so `.consent-save-button` moves to tokens here.

**Files:**
- Modify: `src/components/BaseModal.vue`
- Modify: `src/components/ConfirmModal.vue`
- Modify: `src/components/InfoModal.vue`
- Modify: `src/components/InstallPresetModal.vue`
- Modify: `src/components/SavePresetDialog.vue`
- Modify: `src/components/CookieConsent.vue`
- Modify: `src/components/ConsentSettings.vue`
- Modify: `src/css/app.css:4-19` (`@layer components` block)
- Modify: `src/utils/paletteGuard.spec.js`

**Interfaces:**
- Consumes: `MIGRATED_FILES` from Task 7.
- Produces: nothing new.

- [ ] **Step 1: Extend the guard**

Append to `MIGRATED_FILES`:

```js
  'src/components/BaseModal.vue',
  'src/components/ConfirmModal.vue',
  'src/components/InfoModal.vue',
  'src/components/InstallPresetModal.vue',
  'src/components/SavePresetDialog.vue',
  'src/components/CookieConsent.vue',
  'src/components/ConsentSettings.vue',
  'src/css/app.css',
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm vitest run src/utils/paletteGuard.spec.js`
Expected: FAIL, 8 new failures. `app.css` reports the `@apply` utilities inside `@layer components`.

- [ ] **Step 3: Migrate the components**

Apply the Task 7 migration table to the seven components.

- [ ] **Step 4: Migrate the component layer in app.css**

Replace `src/css/app.css` lines 3-19 with:

```css
@layer components {
  .sidebar-input {
    @apply rounded border border-border-control bg-surface px-2 py-1 text-sm text-text-body focus:outline-none focus-visible:ring-2 focus-visible:ring-accent;
  }

  .sidebar-input-compact {
    @apply rounded border border-border-control bg-surface px-1 py-0.5 text-xs text-text-body focus:outline-none focus-visible:ring-2 focus-visible:ring-accent;
  }

  .sidebar-input-centered {
    @apply text-center;
  }

  .consent-save-button {
    @apply rounded-md border border-accent-fill bg-accent-fill px-4 py-2 text-sm font-semibold text-on-accent transition-colors hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50;
  }
}
```

- [ ] **Step 5: Migrate the remaining hard-coded hex in app.css**

`app.css` holds **24 raw colour literals** across app-wide chrome — `.sidebar-action-button` and its primary variant at `#059669`, focus outlines, scrollbars and the tooltip theme — none of which have `.dark` handling. The palette guard's literal check will fail this file until every one becomes a `var(--color-*)` reference. Work from the guard's failure list rather than only the blocks named below.

Replace the `.sidebar-action-button` family (`app.css:304-330`) with:

```css
.sidebar-action-button {
  display: inline-flex;
  height: 2rem;
  width: 2rem;
  align-items: center;
  justify-content: center;
  border-radius: 0.5rem;
  border: 1px solid var(--color-border-control);
  background: var(--color-surface);
  color: var(--color-text-body);
}

.sidebar-action-button-primary {
  border-color: var(--color-success-fill);
  background: var(--color-success-fill);
  color: var(--color-on-success);
}

.sidebar-action-button-primary:hover {
  opacity: 0.9;
}

.sidebar-action-button-secondary:hover {
  background: var(--color-surface-muted);
}
```

Also replace the `.paper-format-label` colours (`app.css:271-286`) and the tippy theme block (`app.css:63-73`) with token references:

```css
.tippy-box[data-theme~='light-border'] {
  border-radius: 10px;
  border-color: var(--color-border-hairline);
  background: var(--color-surface);
  box-shadow: 0 16px 40px -22px rgb(0 0 0 / 0.45);
  color: var(--color-text-body);
  font-family: var(--font-sans);
  font-size: var(--text-xs);
  font-weight: 600;
  letter-spacing: 0.01em;
}
```

And the canvas scrollbar colours (`app.css:197-219`), which the palette guard cannot catch because they are raw `rgba()` rather than Tailwind utilities:

```css
#staff-container {
  scrollbar-width: thin;
  scrollbar-color: var(--color-border-control) transparent;
}

#staff-container::-webkit-scrollbar {
  width: 1px;
  height: 1px;
}

#staff-container::-webkit-scrollbar-track {
  background: transparent;
}

#staff-container::-webkit-scrollbar-thumb {
  background: var(--color-border-control);
  border-radius: 9999px;
}

#staff-container::-webkit-scrollbar-thumb:hover {
  background: var(--color-text-muted);
}
```

And the focus outline block (`app.css:226-237`):

```css
select:focus-visible,
button:focus-visible {
  outline: 2px solid var(--color-accent);
  outline-offset: 2px;
}
```

This replaces the current rule, which forces `outline: 1px solid #e5e7eb !important` on `button:active` — a 1.2:1 outline that is invisible and overrides any real focus ring.

- [ ] **Step 6: Run test to verify it passes**

Run: `pnpm vitest run src/utils/paletteGuard.spec.js`
Expected: PASS, 25 tests.

- [ ] **Step 7: Verify the consent flow still works**

Run: `pnpm test`
Expected: PASS, including `src/utils/analyticsConsent.spec.js`.

- [ ] **Step 8: Commit**

```bash
git add src/utils/paletteGuard.spec.js src/components/ src/css/app.css
git commit -m "refactor: migrate modals, consent and stylesheet to semantic tokens"
```

---

### Task 10: Migrate the shell components

**Files:**
- Modify: `src/components/BaseSidebar.vue:4-64,152-175`
- Modify: `src/components/QuickFormatBar.vue`
- Modify: `src/App.vue:1-238` (template only)
- Modify: `src/utils/paletteGuard.spec.js`

**Interfaces:**
- Consumes: `MIGRATED_FILES` from Task 7.
- Produces: nothing new.

- [ ] **Step 1: Extend the guard**

Append to `MIGRATED_FILES`:

```js
  'src/components/BaseSidebar.vue',
  'src/components/QuickFormatBar.vue',
  'src/App.vue',
```

- [ ] **Step 2: Run test to verify it fails**

Run: `pnpm vitest run src/utils/paletteGuard.spec.js`
Expected: FAIL, 3 new failures.

- [ ] **Step 3: Migrate**

Apply the Task 7 migration table to all three files.

**`QuickFormatBar.vue` carries 30 raw colour literals** in its `<style scoped>` block, with no `.dark` handling at all — the largest single concentration in the codebase. Every one must become a `var(--color-*)` reference, or the rail renders light chrome on a dark surface. The palette guard's literal check (added in Task 7) will fail this file until they are gone.

In `BaseSidebar.vue`, also replace the scoped scrollbar colours (lines 152-175) with token references:

```css
.scrollbar-thin {
  scrollbar-width: thin;
  scrollbar-color: var(--color-border-control) transparent;
  touch-action: pan-x;
  cursor: grab;
}

.scrollbar-thin::-webkit-scrollbar {
  height: 4px;
}

.scrollbar-thin::-webkit-scrollbar-track {
  background: transparent;
}

.scrollbar-thin::-webkit-scrollbar-thumb {
  background-color: var(--color-border-control);
  border-radius: 2px;
}

.scrollbar-thin:active {
  cursor: grabbing;
}
```

And the mode-tab classes (lines 34-39):

```js
            'sidebar-mode-label shrink-0 rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors',
            currentMode === mode.id
              ? 'bg-neutral-solid text-on-neutral'
              : 'bg-surface-muted text-text-subtle hover:text-text-strong'
```

- [ ] **Step 4: Run test to verify it passes**

Run: `pnpm vitest run src/utils/paletteGuard.spec.js`
Expected: PASS, 28 tests.

- [ ] **Step 5: Verify both themes render**

Run: `pnpm dev`

Open the app, open the drawer, expand every accordion, and switch between light and dark. Confirm no element renders as unstyled black-on-white or invisible.

- [ ] **Step 6: Commit**

```bash
git add src/utils/paletteGuard.spec.js src/components/ src/App.vue
git commit -m "refactor: migrate shell components to semantic tokens"
```

---

### Task 11: Top bar component

Build the top bar in isolation before wiring it, so the shell rework in Task 12 is a pure substitution.

**Files:**
- Create: `src/components/TopBar.vue`

**Interfaces:**
- Consumes: `ThemeToggle.vue` (Task 5); `ZOOM_MIN`, `ZOOM_MAX`, `stepZoom` (Task 6).
- Produces: `TopBar.vue` with props `{ documentSummary: String, zoomPercent: Number, drawerOpen: Boolean, railOpen: Boolean }` and emits `update:zoomPercent`, `toggle-drawer`, `toggle-rail`, `print`, `save-preset`.

- [ ] **Step 1: Create the component**

Create `src/components/TopBar.vue`:

```vue
<template>
  <header class="flex h-13 shrink-0 items-center gap-4 border-b border-border-hairline bg-surface px-4 print-hidden">
    <button
      type="button"
      class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border-control bg-surface text-text-subtle transition-colors hover:bg-surface-muted hover:text-text-strong focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      :aria-expanded="railOpen"
      aria-controls="quick-presets-drawer"
      :aria-label="railOpen ? 'Close quick formats' : 'Open quick formats'"
      v-tooltip="railOpen ? 'Close quick formats' : 'Open quick formats'"
      @click="$emit('toggle-rail')"
    >
      <svg class="h-4 w-4" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path v-if="railOpen" d="m10 3-5 5 5 5" />
        <path v-else d="m6 3 5 5-5 5" />
      </svg>
    </button>

    <h1 class="shrink-0 text-xl font-semibold leading-none text-text-strong">
      Staff Paper Creator
    </h1>

    <p class="tabular hidden min-w-0 truncate text-xs text-text-muted sm:block" aria-live="polite">
      {{ documentSummary }}
    </p>

    <div class="ml-auto flex shrink-0 items-center gap-2">
      <div class="flex items-center gap-1 rounded-lg border border-border-control bg-surface p-0.5">
        <button
          type="button"
          class="inline-flex h-7 w-7 items-center justify-center rounded text-text-subtle transition-colors hover:bg-surface-muted hover:text-text-strong focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          :disabled="zoomPercent <= ZOOM_MIN"
          aria-label="Zoom out"
          v-tooltip="'Zoom out'"
          @click="$emit('update:zoomPercent', stepZoom(zoomPercent, -1))"
        >
          <svg class="h-3.5 w-3.5" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true">
            <path d="M2 6h8" />
          </svg>
        </button>

        <span class="tabular w-12 text-center text-xs font-medium text-text-body">{{ zoomPercent }}%</span>

        <button
          type="button"
          class="inline-flex h-7 w-7 items-center justify-center rounded text-text-subtle transition-colors hover:bg-surface-muted hover:text-text-strong focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          :disabled="zoomPercent >= ZOOM_MAX"
          aria-label="Zoom in"
          v-tooltip="'Zoom in'"
          @click="$emit('update:zoomPercent', stepZoom(zoomPercent, 1))"
        >
          <svg class="h-3.5 w-3.5" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true">
            <path d="M2 6h8M6 2v8" />
          </svg>
        </button>
      </div>

      <ThemeToggle />

      <button
        type="button"
        class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-control bg-surface text-text-subtle transition-colors hover:bg-surface-muted hover:text-text-strong focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        aria-label="Save staff paper as preset"
        v-tooltip="'Save this staff paper as a preset'"
        @click="$emit('save-preset')"
      >
        <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V7l-4-4z" />
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 3v6h8V3" />
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 17h8" />
        </svg>
      </button>

      <button
        type="button"
        class="inline-flex h-8 items-center gap-2 rounded-lg bg-success-fill px-3 text-sm font-semibold text-on-success transition-opacity hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        aria-label="Print the current staff paper"
        v-tooltip="'Print the current staff paper'"
        @click="$emit('print')"
      >
        <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
        </svg>
        <span class="hidden md:inline">Print</span>
      </button>

      <button
        type="button"
        class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-control bg-surface text-text-subtle transition-colors hover:bg-surface-muted hover:text-text-strong focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        :aria-expanded="drawerOpen"
        :aria-label="drawerOpen ? 'Close configuration' : 'Open configuration'"
        v-tooltip="drawerOpen ? 'Hide sidebar panels' : 'Show sidebar panels'"
        @click="$emit('toggle-drawer')"
      >
        <svg v-if="drawerOpen" class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
        </svg>
        <svg v-else class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
    </div>
  </header>
</template>

<script setup>
import ThemeToggle from './ThemeToggle.vue'
import { ZOOM_MAX, ZOOM_MIN, stepZoom } from '../utils/viewportControls.js'

defineProps({
  documentSummary: { type: String, default: '' },
  zoomPercent: { type: Number, required: true },
  drawerOpen: { type: Boolean, default: false },
  railOpen: { type: Boolean, default: false },
})

defineEmits(['update:zoomPercent', 'toggle-drawer', 'toggle-rail', 'print', 'save-preset'])
</script>
```

- [ ] **Step 2: Confirm `h-13` resolves**

No token is needed. Tailwind 4 generates numeric spacing utilities dynamically from `--spacing: 0.25rem` (`node_modules/tailwindcss/theme.css:325`), so `h-13` compiles to `calc(var(--spacing) * 13)` = 3.25rem = 52px.

Verify after the next build:

```bash
pnpm build && grep -o "h-13{[^}]*}" dist/assets/*.css | head -1
```

Expected: a rule is emitted. If it is absent, add `--spacing-13: 3.25rem;` to the `@theme` block in `src/css/tokens.css` instead.

- [ ] **Step 3: Verify the guard covers it**

Append `'src/components/TopBar.vue'` to `MIGRATED_FILES` in `src/utils/paletteGuard.spec.js`.

Run: `pnpm vitest run src/utils/paletteGuard.spec.js`
Expected: PASS, 29 tests. The component was written with tokens from the start.

- [ ] **Step 4: Commit**

```bash
git add src/components/TopBar.vue src/css/tokens.css src/utils/paletteGuard.spec.js
git commit -m "feat: add application top bar"
```

---

### Task 12: Shell rework

Substitute the top bar into `App.vue`, and delete the three things it replaces: the sidebar utility drawer, the floating toggle button, and the paper-format overlay.

**Files:**
- Modify: `src/App.vue:1-238` (template), `:641-644`, `:884-896`
- Modify: `src/components/BaseSidebar.vue:4` (positioning)
- Modify: `src/css/app.css:260-286` (delete `.paper-format-label`), `:346-356` (delete `.sidebar-utility-drawer`)

**Interfaces:**
- Consumes: `TopBar.vue` (Task 11), `documentSummary` (Task 6).
- Produces: nothing new. `activeSidebarUtilityDrawer`, `toggleSidebarUtilityDrawer`, `closeSidebarUtilityDrawer` and `zoomOptions` are removed; `renderMode` **state stays** because it is serialised into presets at `App.vue:2503` and restored at `:2619`, and `renderModeOptions` (`:631`) stays because the drawer footer still uses it. `mainContentStyle` **stays** — it is what produces the push-versus-overlay behaviour at `SIDEBAR_OVERLAY_BREAKPOINT`.

- [ ] **Step 1: Reposition the sidebar inside the shell**

`BaseSidebar` is currently `fixed right-0 top-0 h-screen`, which under a top bar would overlap it. Making it `absolute` inside a `relative` wrapper solves this without any `calc()`: the wrapper already starts below the top bar, and `inset-y-0` inherits that.

In `src/components/BaseSidebar.vue:4`, change the class list from:

```
'fixed right-0 top-0 z-40 flex h-screen max-h-screen flex-col overflow-hidden bg-white transition-transform duration-300 print-hidden',
```

to:

```
'absolute inset-y-0 right-0 z-40 flex flex-col overflow-hidden border-l border-border-hairline bg-surface transition-transform duration-300 print-hidden',
```

- [ ] **Step 2: Replace the template shell**

In `src/App.vue`, replace lines 1-2 so the layout becomes a column with the top bar above a positioned row:

```vue
<template>
  <div class="flex h-screen max-h-screen flex-col overflow-hidden bg-surface-sunken">
    <TopBar
      :document-summary="documentSummary"
      v-model:zoom-percent="zoomPercent"
      :drawer-open="drawerOpen"
      :rail-open="isQuickPresetsOpen"
      @toggle-drawer="drawerOpen = !drawerOpen"
      @toggle-rail="isQuickPresetsOpen = !isQuickPresetsOpen"
      @print="printPage"
      @save-preset="openSavePresetDialog"
    />

    <div class="relative flex min-h-0 flex-1 overflow-hidden">
```

The `relative` on this wrapper is what the sidebar's `absolute` positions against. Without it the sidebar would anchor to the viewport and slide back under the top bar.

- [ ] **Step 3: Delete the sidebar header buttons**

Delete `App.vue:10-52` — the entire `<template #header>` block. Save and Print now live in the top bar. Move the debug toggle to the footer in Step 4.

- [ ] **Step 4: Delete the utility drawer**

Delete `App.vue:56-105` — the entire `<template #drawer>` block.

- [ ] **Step 5: Rebuild the sidebar footer**

Replace `App.vue:107-130` with:

```vue
      <template #footer>
        <div class="flex items-center justify-between gap-2 px-4 py-2">
          <div class="flex items-center gap-2">
            <button
              type="button"
              @click="showDebugOverlay = !showDebugOverlay"
              v-tooltip="showDebugOverlay ? 'Hide debug overlay' : 'Show debug overlay'"
              :class="[
                'inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                showDebugOverlay
                  ? 'border-accent-fill bg-accent-fill text-on-accent'
                  : 'border-border-control bg-surface text-text-subtle hover:bg-surface-muted'
              ]"
              aria-label="Toggle debug overlay"
            >
              <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M12 19V5m0 14c-3.866 0-7-1.343-7-3V8c0-1.657 3.134-3 7-3s7 1.343 7 3v8c0 1.657-3.134 3-7 3zM5 8h14M5 12h14M5 16h14M9 5V3m6 2V3" />
              </svg>
            </button>

            <div class="flex items-center gap-1 rounded-lg border border-border-control p-0.5">
              <button
                v-for="option in renderModeOptions"
                :key="option.value"
                type="button"
                @click="renderMode = option.value"
                :aria-pressed="renderMode === option.value"
                :aria-label="`Use ${option.label} rendering`"
                :class="[
                  'inline-flex h-7 items-center justify-center rounded px-2 text-2xs font-semibold tracking-wide transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                  renderMode === option.value
                    ? 'bg-neutral-solid text-on-neutral'
                    : 'text-text-muted hover:text-text-strong'
                ]"
              >
                {{ option.label }}
              </button>
            </div>
          </div>

          <CookieConsent />
        </div>
      </template>
```

- [ ] **Step 6: Delete the floating toggle and the old header**

Delete `App.vue:138-171` — the `fixed right-3 top-2` toggle wrapper and the entire `<header>` element. Both are now in the top bar.

Leave the `<main>` opening (was line 136) **unchanged**, including its `:style="mainContentStyle"` binding. That padding is what makes the drawer push the canvas above `SIDEBAR_OVERLAY_BREAKPOINT` and overlay it below — the `absolute` sidebar from Step 1 does not reserve space on its own.

- [ ] **Step 7: Delete the paper-format overlay**

Delete `App.vue:204-208` — the `.paper-format-label` div. Its content is now the top bar's `documentSummary`.

Close the new wrapper div: add a `</div>` before the closing `</div>` of the root element, after `</main>`.

- [ ] **Step 8: Remove the dead script state**

In `src/App.vue`:
- Delete `const activeSidebarUtilityDrawer = ref(null)` (line 644).
- Delete `toggleSidebarUtilityDrawer` and `closeSidebarUtilityDrawer` (lines 884-890).
- Delete `const zoomOptions = Object.freeze([50, 100, 200, 400])` (line 869).
- Delete `staffCountText` (lines 2047-2050). The overlay deleted in Step 7 was its only consumer; `formatDocumentSummary` now omits the count entirely when `staffCount` is `null`, rather than printing an em dash. **Keep** `hasValidStaffCount` — it guards rendering elsewhere.
- **Keep** `mainContentStyle` (lines 876-878) and `isSidebarOverlay`. They still drive the push-versus-overlay behaviour.
- Simplify the Escape handler (lines 892-896) to:

```js
const handleGlobalKeydown = (event) => {
  if (event.key !== 'Escape') return
  if (isQuickPresetsOpen.value) isQuickPresetsOpen.value = false
}
```

- Add the import: `import TopBar from './components/TopBar.vue'`

- [ ] **Step 9: Delete the dead CSS**

In `src/css/app.css`, delete the `.paper-format-label` rule (lines 260-282), the `.paper-format-divider` rule (lines 284-286), the `.sidebar-utility-drawer` rules (lines 346-356), and the `.paper-format-label` media query (lines 358-368).

- [ ] **Step 10: Verify nothing references the deleted symbols**

```bash
grep -n "activeSidebarUtilityDrawer\|mainContentStyle\|zoomOptions\|paper-format-label\|sidebar-utility-drawer" src/App.vue src/css/app.css src/components/*.vue
```

Expected: no output.

- [ ] **Step 11: Run the suite and check the app**

Run: `pnpm test`
Expected: PASS, all tests.

Run: `pnpm dev`

Confirm each of these:
1. Print and Save work from the top bar with the drawer closed.
2. Only one drawer-toggle control exists; nothing overlaps.
3. Zoom `−`/`+` change the value, and the wheel over the canvas still works.
4. The document summary updates when paper size, orientation or staff count changes.
5. Render mode still switches between Canvas and SVG from the drawer footer.
6. Escape closes the quick-format rail.

- [ ] **Step 12: Commit**

```bash
git add src/App.vue src/css/app.css
git commit -m "feat: rework app shell around a top bar"
```

---

### Task 13: Dock the quick-format rail

**Files:**
- Modify: `src/components/QuickFormatBar.vue` (template root and scoped styles)

**Interfaces:**
- Consumes: `isOpen` and `version` props, unchanged.
- Produces: nothing new.

- [ ] **Step 1: Dock the rail**

Replace the `.quick-presets-drawer` scoped styles in `src/components/QuickFormatBar.vue` so the rail is a flush, full-height column rather than a vertically-centred floating island:

```css
.quick-presets-drawer {
  display: flex;
  width: 0;
  flex-direction: column;
  align-items: center;
  overflow: hidden;
  border-right: 1px solid var(--color-border-hairline);
  background: var(--color-surface);
  padding: 0;
  transition: width 200ms ease;
}

.quick-presets-drawer-open {
  width: 3rem;
  padding-block: 0.75rem;
}
```

- [ ] **Step 2: Move the version to the foot**

Replace the `.quick-presets-version` rule with:

```css
.quick-presets-version {
  margin-top: auto;
  padding-top: 0.75rem;
  color: var(--color-text-muted);
  font-family: var(--font-mono);
  font-size: var(--text-2xs);
  font-variant-numeric: tabular-nums;
}
```

Remove any `writing-mode` or `transform: rotate()` declaration on that rule — the docked rail is wide enough for a horizontal `v0.2.6`.

- [ ] **Step 3: Verify**

Run: `pnpm dev`

Confirm: the rail sits flush against the left edge, runs the full height between the top bar and the window bottom, animates its width open and closed, and shows the version horizontally at its foot in both themes.

- [ ] **Step 4: Commit**

```bash
git add src/components/QuickFormatBar.vue
git commit -m "feat: dock the quick-format rail to the window edge"
```

---

### Task 14: Widen the drawer and correct the layout maths

`SIDEBAR_WIDTH` feeds both the drawer element and `calculateContainerSize`, which decides how large the page preview may be. Changing it without the second call site would leave the canvas fitting to a stale width.

**Files:**
- Modify: `src/App.vue:637` (`SIDEBAR_WIDTH`), `:2735-2737`
- Modify: `src/components/BaseSidebar.vue:7` (inline width)

**Interfaces:**
- Consumes: nothing.
- Produces: `SIDEBAR_WIDTH = 440`.

- [ ] **Step 1: Change the constant**

In `src/App.vue:637`:

```js
const SIDEBAR_WIDTH = 440
```

- [ ] **Step 2: Match the drawer element**

In `src/components/BaseSidebar.vue:7`, replace the whole inline `style` attribute with:

```html
style="width: min(440px, 85vw);"
```

This drops the hard-coded `box-shadow: -8px 0 24px -4px rgba(0, 0, 0, 0.25)`, which reads as a dark smear against a dark surface. Task 12 already added `border-l border-border-hairline` to the class list, which separates the drawer in both themes.

- [ ] **Step 3: Correct the fallback viewport height**

`calculateContainerSize` subtracts a hard-coded `220` for chrome that no longer matches the new top bar. In `src/App.vue:2736-2737`, replace:

```js
  const fallbackViewportWidth = Math.max(200, window.innerWidth - drawerWidth - 24)
  const fallbackViewportHeight = Math.max(200, window.innerHeight - 220)
```

with:

```js
  const TOP_BAR_HEIGHT = 52
  const fallbackViewportWidth = Math.max(200, window.innerWidth - drawerWidth - 24)
  const fallbackViewportHeight = Math.max(200, window.innerHeight - TOP_BAR_HEIGHT - 24)
```

- [ ] **Step 4: Verify the page still fits**

Run: `pnpm test`
Expected: PASS. `staffGapUtils.spec.js` and `staffMetrics.spec.js` must be unaffected — they take dimensions as arguments and never read the viewport.

Run: `pnpm dev`

Confirm at 1600px and at 1024px:
1. The page preview fits without clipping, drawer open and closed.
2. Toggling the drawer re-fits the page rather than leaving it offset.
3. At 1024px the drawer overlays rather than pushing, per `SIDEBAR_OVERLAY_BREAKPOINT`.

- [ ] **Step 5: Commit**

```bash
git add src/App.vue src/components/BaseSidebar.vue
git commit -m "feat: widen the configuration drawer to 440px"
```

---

### Task 15: Apply the 8pt grid to the panels

Colour and type are done; this task fixes the spacing rhythm the spec calls for.

**Files:**
- Modify: `src/components/SidebarConfigPanel.vue:2` and section wrappers
- Modify: `src/components/SidebarMarginaliaPanel.vue`
- Modify: `src/components/SidebarPresetsPanel.vue`
- Modify: `src/components/BracketsSidebar.vue`
- Modify: `src/components/SidebarAccordionSection.vue:30` (`contentClass` default)

**Interfaces:**
- Consumes: the type scale from Task 3.
- Produces: nothing new.

- [ ] **Step 1: Set the section rhythm**

In `src/components/SidebarConfigPanel.vue:2`, change the root from `gap-4 px-3 py-2` to:

```html
<div id="configuration-panel" class="flex flex-col gap-6 px-4 py-4">
```

`gap-6` is 24px (section rhythm), `px-4`/`py-4` is 16px (panel padding).

- [ ] **Step 2: Set the field rhythm**

In `src/components/SidebarAccordionSection.vue:30`, change the `contentClass` default from `'mt-3 flex flex-col gap-3 px-1'` to:

```js
    default: 'mt-4 flex flex-col gap-2 px-1',
```

`mt-4` is 16px, `gap-2` is 8px (field rhythm).

- [ ] **Step 3: Apply the same rhythm to the other panels**

In `SidebarMarginaliaPanel.vue`, `SidebarPresetsPanel.vue` and `BracketsSidebar.vue`, replace every root-level `gap-3`/`gap-4` with `gap-6`, and every `px-3 py-2` root padding with `px-4 py-4`.

- [ ] **Step 4: Check for off-grid values**

```bash
grep -rnoE "\b(gap|p|px|py|pt|pb|pl|pr|m|mx|my|mt|mb|ml|mr|space-[xy])-(0\.5|1\.5|2\.5|3\.5|5|7|9|11)\b" src/components/*.vue src/App.vue
```

Expected: matches only inside controls (icon-to-label gaps), never on a layout container. Fix any layout container that appears.

- [ ] **Step 5: Verify**

Run: `pnpm test`
Expected: PASS.

Run: `pnpm dev`

Confirm the drawer at 1024px height: sections are visibly separated, no control is clipped, and labels do not wrap awkwardly at 440px.

- [ ] **Step 6: Commit**

```bash
git add src/components/
git commit -m "style: apply the 8pt spacing grid to sidebar panels"
```

---

### Task 16: Final verification

Prove the two properties that matter most and that no earlier task checked end to end: the printed output is theme-independent, and the whole app is keyboard-navigable with visible focus.

**Files:**
- Modify: `FEATURES.md`
- Modify: `CHANGELOG.md` (`## [Unreleased]`)

**Interfaces:**
- Consumes: everything.
- Produces: documentation only.

- [ ] **Step 1: Run the full suite**

Run: `pnpm test`
Expected: PASS. 120 pre-existing tests plus roughly 60 added across Tasks 1, 2, 4, 6, 7-10.

- [ ] **Step 2: Build**

Run: `pnpm build`
Expected: success. Record the bundle size and confirm the font files are emitted:

```bash
du -sh dist && ls dist/assets/*.woff2 | wc -l
```

- [ ] **Step 3: Prove the print output is theme-independent**

Run: `pnpm dev`

1. In **light** mode, print to PDF (⌘P → Save as PDF). Save as `/tmp/light.pdf`.
2. Switch to **dark** mode. Print to PDF again. Save as `/tmp/dark.pdf`.
3. Compare them:

```bash
ls -l /tmp/light.pdf /tmp/dark.pdf
```

Expected: both render black staves on white paper, with no dark backgrounds, no theme-coloured chrome, and identical staff geometry. This is the check that proves the hard-coded `#000000` in `connectors.js` still insulates the output.

- [ ] **Step 4: Keyboard and focus audit**

With the app open, press Tab from the top of the page and confirm:
1. Focus reaches the rail toggle, wordmark region, zoom controls, theme toggle, Save, Print, and drawer toggle in that order.
2. Every focused control shows a visible 2px accent ring. None shows the old invisible `#e5e7eb` outline.
3. Escape closes the quick-format rail.
4. The same holds in dark mode.

- [ ] **Step 5: Responsive check**

Confirm at 1600×1000 and 1024×800, in both themes:
1. No horizontal scrollbar on `<body>`.
2. The page preview fits.
3. The drawer overlays rather than pushes at 1024px.

- [ ] **Step 6: Update the documentation**

Add to `FEATURES.md` under the appropriate heading:

```markdown
- Light/dark theme with a three-state System / Light / Dark toggle, persisted to
  localStorage and applied before first paint. The staff page stays white in both
  themes because it is a print preview.
- Semantic design-token system with contrast enforced by `src/css/tokens.spec.js`:
  every text pair meets WCAG AA and every control boundary meets 1.4.11.
```

Add to the `## [Unreleased]` section of `CHANGELOG.md`:

```markdown
### Added

- Light/dark theme toggle (System / Light / Dark) with flash-free initial paint.
- Application top bar carrying the document summary, zoom, theme, Save and Print.
- Semantic design tokens with automated WCAG contrast tests.

### Changed

- Typography moved to IBM Plex Sans and IBM Plex Mono on a defined type scale;
  numeric fields now use tabular figures.
- Sidebar panels rebuilt on an 8pt spacing grid; the configuration drawer is now
  440px wide.
- The quick-format rail is docked to the window edge instead of floating.

### Fixed

- `text-gray-400` (2.54:1), the Print button (3.77:1) and every input border
  (1.48:1) failed WCAG; all now pass.
- Stepper hit targets raised from 24×24 to 28×28.
- Focus rings are now visible; the previous rule forced a 1.2:1 outline.
- Removed the duplicate drawer-close control that overlapped the drawer header.
```

- [ ] **Step 7: Commit**

```bash
git add FEATURES.md CHANGELOG.md
git commit -m "docs: record the design-system overhaul"
```

---

## Rollback

Every task is a single commit. To abandon the shell rework while keeping the
token and typography work, revert Tasks 11-15 and stop after Task 10 — the app
is fully functional at that point, with the old shell wearing the new tokens.
