import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..')

const UTILITY_PREFIX =
  String.raw`\b(?:bg|text|border|ring|divide|accent|fill|stroke|from|via|to|placeholder|outline|decoration|shadow)`

/**
 * Any raw Tailwind palette utility. Once a file is listed in MIGRATED_FILES it
 * must express colour only through the semantic tokens in src/css/tokens.css.
 *
 * Two alternatives, because Tailwind spells its colours two ways:
 *
 *  1. Chromatic ramps with a numeric shade — `bg-gray-200`, `text-blue-600`.
 *  2. The achromatic keywords `-white` and `-black`, which carry NO shade
 *     number and were therefore invisible to an earlier revision of this
 *     pattern. That gap mattered: `text-white` on a themed surface inverts
 *     wrongly in dark mode, because the `on-*` tokens flip between themes
 *     while a literal white does not. Reviewers were catching that by hand
 *     while relying on a guard that structurally could not see it.
 *
 * The optional `/opacity` suffix is matched so `bg-black/40` cannot slip past
 * on a modifier.
 */
const RAW_PALETTE = new RegExp(
  UTILITY_PREFIX +
  String.raw`-(?:gray|slate|zinc|neutral|stone|blue|indigo|emerald|green|red|orange|amber|yellow|purple|violet|pink|rose|sky|cyan|teal|lime)` +
  String.raw`-\d{2,3}(?:\/\d{1,3})?\b` +
  String.raw`|` + UTILITY_PREFIX + String.raw`-(?:white|black)(?:\/\d{1,3})?\b`,
  'g',
)

/**
 * Exact utility strings permitted despite matching RAW_PALETTE, on the same
 * structural grounds as PERMITTED_COLOR_LITERALS below: pure black at partial
 * alpha carries zero hue, so there is no design token for it to become. A
 * modal scrim is opacity math on black, not a colour choice.
 *
 * Keep this a fixed string list. Anything with hue, or with a lightness other
 * than pure black/white, belongs in a token instead.
 */
const PERMITTED_PALETTE_UTILITIES = ['bg-black/40']

/**
 * Any raw CSS colour literal — hex (3/4/6/8 digit), rgb()/rgba(), hsl()/hsla(),
 * hwb(), lab()/oklab(), lch()/oklch(), color(). Keywords that never encode a
 * hue on their own (transparent, currentColor, inherit, none) are deliberately
 * left unflagged — they don't match this pattern and shouldn't, since they
 * carry no palette information to migrate.
 *
 * The function list is closed deliberately: every CSS colour function syntax
 * (legacy and modern) is covered so that swapping `rgb(...)` for `oklch(...)`,
 * `lab(...)`, `color(...)`, etc. cannot silently dodge this check the way an
 * earlier revision of this file let `oklch(...)` do.
 */
export const RAW_COLOR_LITERAL = new RegExp(
  String.raw`#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})\b` +
  String.raw`|\brgba?\(` +
  String.raw`|\bhsla?\(` +
  String.raw`|\bhwb\(` +
  String.raw`|\b(?:ok)?lab\(` +
  String.raw`|\b(?:ok)?lch\(` +
  String.raw`|\bcolor\(`,
  'gi',
)

/**
 * Explicit, narrow carve-out — exact literal strings permitted even though
 * they match RAW_COLOR_LITERAL. Each entry must carry zero hue and zero
 * palette information, the same structural reason `transparent` and
 * `currentColor` are unflagged above: `rgb(0 0 0 / 0.45)` is pure black at
 * partial alpha (chroma 0, hue 0 in every colour space) — it is opacity math
 * on black, not a colour choice, so there is nothing here for a design token
 * to replace. This is a fixed string match, not a pattern: do not add an
 * entry for any value that carries hue, or lightness other than pure
 * black/white, or turn this into a general achromatic-colour detector — that
 * would just reopen the hole this list exists to close.
 */
const PERMITTED_COLOR_LITERALS = ['rgb(0 0 0 / 0.45)']

function stripPermittedColorLiterals(text) {
  return PERMITTED_COLOR_LITERALS.reduce(
    (remaining, literal) => remaining.split(literal).join(''),
    text,
  )
}

const STYLE_BLOCK_PATTERN = /<style\b[^>]*>([\s\S]*?)<\/style>/gi

/**
 * Narrows a file's source to the text a CSS-colour check should scan.
 * `.vue` files are narrowed to their `<style>` block(s) only — this
 * deliberately excludes `<script>`, so canvas draw-call colours (a different
 * mechanism entirely) stay out of this guard's jurisdiction. `.css` files are
 * checked in full.
 */
export function getCssScope(relativePath, source) {
  if (!relativePath.endsWith('.vue')) {
    return source
  }

  const blocks = []
  let match

  while ((match = STYLE_BLOCK_PATTERN.exec(source)) !== null) {
    blocks.push(match[1])
  }

  return blocks.join('\n')
}

export function findRawColorLiterals(relativePath, source) {
  const scope = stripPermittedColorLiterals(getCssScope(relativePath, source))
  return scope.match(RAW_COLOR_LITERAL) ?? []
}

// Tasks 8, 9 and 10 append their files here.
//
// src/utils/connectors.js must NEVER be added to this list. Its `#000000`
// literals keep printed staff-connector strokes black in both light and dark
// theme — that colour is deliberately not themed, the same way the
// `@media print` block in app.css is not themed. Unlike tokens.css (which has
// an explicit filter below), connectors.js has no structural exemption; its
// safety today depends entirely on nobody appending it here. Read this
// comment before adding it.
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
  'src/components/SidebarConfigPanel.vue',
  'src/components/SidebarMarginaliaPanel.vue',
  'src/components/SidebarPresetsPanel.vue',
  'src/components/StaffSymbolsPanel.vue',
  'src/components/StaffAssignmentCard.vue',
  'src/components/StaffPresetPicker.vue',
  'src/components/BracketsSidebar.vue',
  'src/components/BaseModal.vue',
  'src/components/ConfirmModal.vue',
  'src/components/InfoModal.vue',
  'src/components/InstallPresetModal.vue',
  'src/components/SavePresetDialog.vue',
  'src/components/CookieConsent.vue',
  'src/components/ConsentSettings.vue',
  'src/css/app.css',
  'src/components/BaseSidebar.vue',
  'src/components/QuickFormatBar.vue',
  'src/App.vue',
  'src/components/TopBar.vue',
  'src/components/ThemeToggle.vue',
]

// src/css/tokens.css is the token *source* — hex belongs there and it is
// hard-excluded from the colour-literal check even if a future task lists it.
const COLOR_LITERAL_FILES = MIGRATED_FILES.filter(
  (relativePath) => relativePath !== 'src/css/tokens.css',
)

function stripPermittedPaletteUtilities(text) {
  return PERMITTED_PALETTE_UTILITIES.reduce(
    (remaining, utility) => remaining.split(utility).join(''),
    text,
  )
}

describe('palette migration', () => {
  it.each(MIGRATED_FILES)('%s expresses colour only through semantic tokens', (relativePath) => {
    const source = readFileSync(resolve(ROOT, relativePath), 'utf8')
    expect(stripPermittedPaletteUtilities(source).match(RAW_PALETTE) ?? []).toEqual([])
  })

  it.each(COLOR_LITERAL_FILES)('%s uses no raw colour literals in its CSS', (relativePath) => {
    const source = readFileSync(resolve(ROOT, relativePath), 'utf8')
    expect(findRawColorLiterals(relativePath, source)).toEqual([])
  })
})
