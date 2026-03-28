import { describe, expect, it } from 'vitest'
import { Stave } from 'vexflow'
import {
  alignSystemStaveModifiers,
  applyStaffModifiersToStave,
} from './staveModifiers.js'

const getBeginModifierByCategory = (stave, category) =>
  stave
    .getModifiers()
    .find((modifier) => modifier.getCategory?.() === category)

describe('applyStaffModifiersToStave', () => {
  it('adds clefs and time signatures to a stave', () => {
    const stave = new Stave(10, 20, 300, { spacingBetweenLinesPx: 20 })

    applyStaffModifiersToStave(stave, {
      clef: 'bass',
      clefAnnotation: '8vb',
      clefScale: 1.25,
      clefOffsetX: -6,
      clefOffsetY: 4,
      timeSignature: '4/4',
    })

    const clefModifier = getBeginModifierByCategory(stave, 'Clef')
    expect(stave.getClef()).toBe('bass')
    expect(clefModifier).toBeTruthy()
    expect(clefModifier?.fontSizeInPoints).toBeGreaterThan(38)
    expect(clefModifier?.getXShift()).toBe(-6)
    expect(clefModifier?.getYShift()).toBe(4)
    expect(getBeginModifierByCategory(stave, 'TimeSignature')).toBeTruthy()
  })
})

describe('alignSystemStaveModifiers', () => {
  it('aligns beginning clefs and note start positions across system staves', () => {
    const trebleStave = applyStaffModifiersToStave(new Stave(10, 20, 300), {
      clef: 'treble',
    })
    const bassStave = applyStaffModifiersToStave(new Stave(10, 120, 300), {
      clef: 'bass',
      timeSignature: '4/4',
    })

    alignSystemStaveModifiers([trebleStave, bassStave])

    const trebleClef = getBeginModifierByCategory(trebleStave, 'Clef')
    const bassClef = getBeginModifierByCategory(bassStave, 'Clef')

    expect(trebleClef?.getX()).toBe(bassClef?.getX())
    expect(trebleStave.getNoteStartX()).toBe(bassStave.getNoteStartX())
  })
})
