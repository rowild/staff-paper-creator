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

/**
 * Any raw CSS colour literal — hex (3/4/6/8 digit), rgb()/rgba(), hsl()/hsla().
 * Keywords that never encode a hue on their own (transparent, currentColor,
 * inherit, none) are deliberately left unflagged — they don't match this
 * pattern and shouldn't, since they carry no palette information to migrate.
 */
export const RAW_COLOR_LITERAL = new RegExp(
  String.raw`#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})\b` +
  String.raw`|\brgba?\(` +
  String.raw`|\bhsla?\(`,
  'gi',
)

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
  return getCssScope(relativePath, source).match(RAW_COLOR_LITERAL) ?? []
}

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
]

// src/css/tokens.css is the token *source* — hex belongs there and it is
// hard-excluded from the colour-literal check even if a future task lists it.
const COLOR_LITERAL_FILES = MIGRATED_FILES.filter(
  (relativePath) => relativePath !== 'src/css/tokens.css',
)

describe('palette migration', () => {
  it.each(MIGRATED_FILES)('%s expresses colour only through semantic tokens', (relativePath) => {
    const source = readFileSync(resolve(ROOT, relativePath), 'utf8')
    expect(source.match(RAW_PALETTE) ?? []).toEqual([])
  })

  it.each(COLOR_LITERAL_FILES)('%s uses no raw colour literals in its CSS', (relativePath) => {
    const source = readFileSync(resolve(ROOT, relativePath), 'utf8')
    expect(findRawColorLiterals(relativePath, source)).toEqual([])
  })
})
