import { describe, expect, it } from 'vitest'
import {
  buildBaseGapOverrides,
  buildGroupGapExtras,
  createStaffGapSequence,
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
