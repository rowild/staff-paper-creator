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
