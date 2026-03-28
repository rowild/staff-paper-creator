import { describe, expect, it } from 'vitest'
import {
  buildBaseGapOverrides,
  buildGroupGapExtras,
  createStaffGapSequence,
  fitGapSequenceToHeight,
  resolveSystemSpacing,
} from './staffGapUtils'

describe('buildGroupGapExtras', () => {
  it('maps group spaceAfter to the gap after the group end staff', () => {
    const extras = buildGroupGapExtras(4, [
      {
        groups: [
          { startStaffIndex: 0, endStaffIndex: 1, spaceAfter: 12 },
          { startStaffIndex: 2, endStaffIndex: 3, spaceAfter: 20 },
        ],
      },
    ])

    expect(extras).toEqual([0, 12, 0])
  })

  it('uses the maximum extra spacing when multiple groups share a boundary', () => {
    const extras = buildGroupGapExtras(5, [
      {
        groups: [
          { startStaffIndex: 0, endStaffIndex: 1, spaceAfter: 10 },
          { startStaffIndex: 1, endStaffIndex: 1, spaceAfter: 18 },
        ],
      },
    ])

    expect(extras).toEqual([0, 18, 0, 0])
  })
})

describe('createStaffGapSequence', () => {
  it('adds group spacing on top of the resolved base gap', () => {
    const gaps = createStaffGapSequence(
      4,
      24,
      buildBaseGapOverrides(4, [], []),
      [0, 12, 0]
    )

    expect(gaps).toEqual([24, 36, 24])
  })

  it('keeps explicit staff gaps absolute and adds group spacing on top', () => {
    const gaps = createStaffGapSequence(
      4,
      24,
      buildBaseGapOverrides(4, [{ gapAfter: 40 }, {}, {}], []),
      [0, 12, 0]
    )

    expect(gaps).toEqual([40, 36, 24])
  })
})

describe('fitGapSequenceToHeight', () => {
  it('keeps the sequence unchanged when it already fits', () => {
    expect(fitGapSequenceToHeight([12, 18, 24], 60)).toEqual([12, 18, 24])
  })

  it('compresses positive gaps proportionally when the system would overflow', () => {
    const fitted = fitGapSequenceToHeight([12, 18, 30], 30)

    expect(fitted[0]).toBeCloseTo(6)
    expect(fitted[1]).toBeCloseTo(9)
    expect(fitted[2]).toBeCloseTo(15)
    expect(fitted.reduce((sum, gap) => sum + gap, 0)).toBeCloseTo(30)
  })
})

describe('resolveSystemSpacing', () => {
  it('returns zero for single-system pages', () => {
    expect(resolveSystemSpacing({
      systemsOnPage: 1,
      minimumSpacing: 24,
      availableHeight: 1000,
      systemHeight: 500,
      shouldSpread: true,
    })).toBe(0)
  })

  it('keeps the minimum spacing when spread is disabled', () => {
    expect(resolveSystemSpacing({
      systemsOnPage: 3,
      minimumSpacing: 24,
      availableHeight: 1000,
      systemHeight: 250,
      shouldSpread: false,
    })).toBe(24)
  })

  it('distributes leftover page height across system gaps when spread is enabled', () => {
    expect(resolveSystemSpacing({
      systemsOnPage: 3,
      minimumSpacing: 24,
      availableHeight: 900,
      systemHeight: 250,
      shouldSpread: true,
    })).toBeCloseTo(75)
  })
})
