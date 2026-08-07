/**
 * @vitest-environment node
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { contrastRatio, relativeLuminance } from '../utils/contrast.js'

const css = readFileSync(fileURLToPath(new URL('./tokens.css', import.meta.url)), 'utf8')

/** Strip CSS comments from source to avoid matching them during block parsing. */
const stripComments = (source) => source.replace(/\/\*[\s\S]*?\*\//g, '')

/** Extract the body of the first brace-balanced block following `opener`.
 *  Searches for the opener as a CSS rule at line start (after whitespace only),
 *  anchored to avoid matching substrings in other contexts (e.g., @custom-variant dark).
 */
export const readTokenBlock = (source, opener) => {
  const uncommented = stripComments(source)

  // Build a regex that finds the opener as a CSS rule/at-rule at line start
  // For @theme, match "@theme" at line start; for .dark, match ".dark" at line start
  const pattern = new RegExp(`^\\s*${opener.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*\\{`, 'm')
  const match = uncommented.match(pattern)
  if (!match) throw new Error(`tokens.css is missing the "${opener}" block`)

  const start = match.index
  const open = start + match[0].length - 1  // Position of the {
  let depth = 1  // We're already inside one brace

  for (let index = open + 1; index < uncommented.length; index += 1) {
    if (uncommented[index] === '{') depth += 1
    else if (uncommented[index] === '}') {
      depth -= 1
      if (depth === 0) return uncommented.slice(open + 1, index)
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
      'danger', 'danger-fill', 'warning', 'neutral-solid',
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

  /*
   * `control` is deliberately a low-contrast fill — it is NOT required to
   * reach 3:1 against the surface (that's what the SOLIDS block below
   * asserts for accent-fill/success-fill/etc., and control is intentionally
   * excluded from it). Its actual contract is that `border-control` — the
   * border every control-filled element is expected to carry — is itself
   * distinguishable from that fill. Without this, a component can drop the
   * border (as SidebarToggleRow.vue once did) and the token existence check
   * above stays green while the rendered control has no visible boundary at
   * all.
   */
  it('control is bounded by a distinguishable border-control edge', () => {
    expect(contrastRatio(tokens.control, tokens['border-control'])).toBeGreaterThanOrEqual(3)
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

  it.each(SURFACES)('warning meets AA for normal text on %s', (surface) => {
    expect(contrastRatio(tokens.warning, tokens[surface])).toBeGreaterThanOrEqual(4.5)
  })
})

describe('theme separation', () => {
  it('renders white paper against a distinctly darker canvas in dark mode', () => {
    expect(contrastRatio('#ffffff', dark['surface-sunken'])).toBeGreaterThan(15)
  })
})

/*
 * `paper` represents the printed page, not app chrome — it must read
 * identically in both themes. These assertions turn "we meant to leave this
 * alone" into something the suite enforces: a future `.dark` override would
 * fail the second test even though the merged `dark` object would still
 * silently resolve (object spread masks a same-value override), so the
 * override is checked directly against the raw `.dark` block, not just the
 * merged theme.
 */
describe('paper: deliberately unthemed', () => {
  it('is defined as white in the light token set', () => {
    expect(light.paper).toBe('#ffffff')
  })

  it('carries no override in the .dark block', () => {
    const darkBlockOnly = parseColorTokens(readTokenBlock(css, '.dark'))
    expect(darkBlockOnly.paper).toBeUndefined()
  })

  it('therefore resolves to the same value in both themes', () => {
    expect(dark.paper).toBe(light.paper)
  })
})

/*
 * These guard the parser, which once matched '@theme' inside a comment and
 * returned the .dark block for both themes — every light assertion silently
 * tested dark values while reporting green.
 *
 * They assert the PROPERTY (the two blocks are genuinely different, and each
 * sits on the expected side of the lightness scale) rather than specific hex
 * values. Pinning literals would make the palette immutable: a deliberate
 * redesign would fail these for no reason, which is a test defect, not a
 * finding.
 */
describe('regression: parser robustness', () => {
  it('parses a light surface that is genuinely light', () => {
    expect(relativeLuminance(light.surface)).toBeGreaterThan(0.5)
  })

  it('parses a dark surface that is genuinely dark', () => {
    expect(relativeLuminance(dark.surface)).toBeLessThan(0.2)
  })

  it('parses two token sets that are not identical', () => {
    expect(JSON.stringify(light)).not.toBe(JSON.stringify(dark))
  })

  it('inverts the text/surface relationship between themes', () => {
    expect(relativeLuminance(light['text-strong'])).toBeLessThan(relativeLuminance(light.surface))
    expect(relativeLuminance(dark['text-strong'])).toBeGreaterThan(relativeLuminance(dark.surface))
  })
})
