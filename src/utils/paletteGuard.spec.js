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
