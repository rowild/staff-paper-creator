/**
 * @vitest-environment node
 */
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
