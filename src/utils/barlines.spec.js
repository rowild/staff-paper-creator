import { describe, expect, it } from 'vitest'
import {
  BARLINE_SPAN_MODES,
  getBarlineSpans,
  getFullScoreSpan,
  getGroupBarlineSpans,
  getMeasureBarlineXs,
  mergeSpans,
  spreadMeasures,
} from './barlines.js'

const positions = [
  { staveTop: 0, staveBottom: 40 },
  { staveTop: 60, staveBottom: 100 },
  { staveTop: 120, staveBottom: 160 },
  { staveTop: 180, staveBottom: 220 },
]

const group = (startStaffIndex, endStaffIndex, spansBarline = true) => ({
  startStaffIndex,
  endStaffIndex,
  spansBarline,
})

describe('getFullScoreSpan', () => {
  it('spans the top of the first staff to the bottom of the last', () => {
    expect(getFullScoreSpan(positions)).toEqual({ top: 0, bottom: 220 })
  })

  it('returns null when there are no staves', () => {
    expect(getFullScoreSpan([])).toBeNull()
  })
})

describe('getGroupBarlineSpans', () => {
  it('returns one span per group that spans barlines', () => {
    expect(getGroupBarlineSpans([group(0, 1), group(2, 3)], positions)).toEqual([
      { top: 0, bottom: 100 },
      { top: 120, bottom: 220 },
    ])
  })

  it('skips groups with spansBarline false', () => {
    expect(getGroupBarlineSpans([group(0, 1, false), group(2, 3)], positions)).toEqual([
      { top: 120, bottom: 220 },
    ])
  })

  it('skips groups pointing at staves that do not exist', () => {
    expect(getGroupBarlineSpans([group(0, 9)], positions)).toEqual([])
  })
})

describe('mergeSpans', () => {
  it('merges overlapping spans into one', () => {
    expect(mergeSpans([{ top: 0, bottom: 100 }, { top: 60, bottom: 220 }])).toEqual([
      { top: 0, bottom: 220 },
    ])
  })

  it('keeps separate spans apart', () => {
    expect(mergeSpans([{ top: 120, bottom: 220 }, { top: 0, bottom: 100 }])).toEqual([
      { top: 0, bottom: 100 },
      { top: 120, bottom: 220 },
    ])
  })
})

describe('getBarlineSpans', () => {
  it('returns a single full-height span in full-score mode', () => {
    expect(getBarlineSpans(BARLINE_SPAN_MODES.FULL_SCORE, [], positions)).toEqual([
      { top: 0, bottom: 220 },
    ])
  })

  it('returns nothing in groups-only mode when no group spans barlines', () => {
    expect(getBarlineSpans(BARLINE_SPAN_MODES.GROUPS_ONLY, [], positions)).toEqual([])
  })

  it('returns merged group spans in groups-only mode', () => {
    const groups = [group(0, 1), group(1, 2)]
    expect(getBarlineSpans(BARLINE_SPAN_MODES.GROUPS_ONLY, groups, positions)).toEqual([
      { top: 0, bottom: 160 },
    ])
  })
})

describe('getMeasureBarlineXs', () => {
  it('returns nothing for fewer than two measures', () => {
    expect(getMeasureBarlineXs(100, 400, 0)).toEqual([])
    expect(getMeasureBarlineXs(100, 400, 1)).toEqual([])
  })

  it('returns one divider for two measures', () => {
    expect(getMeasureBarlineXs(100, 400, 2)).toEqual([300])
  })

  it('returns evenly spaced dividers inside the staff', () => {
    expect(getMeasureBarlineXs(100, 400, 4)).toEqual([200, 300, 400])
  })

  it('returns nothing when the staff has no width', () => {
    expect(getMeasureBarlineXs(100, 0, 4)).toEqual([])
  })
})

describe('spreadMeasures', () => {
  it('divides evenly when the total divides cleanly', () => {
    expect(spreadMeasures(20, 5, {})).toEqual([4, 4, 4, 4, 4])
  })

  it('gives the remainder to the earlier systems', () => {
    expect(spreadMeasures(22, 5, {})).toEqual([5, 5, 4, 4, 4])
  })

  it('keeps overrides and splits what remains', () => {
    expect(spreadMeasures(20, 5, { 0: 2 })).toEqual([2, 5, 5, 4, 4])
  })

  it('never goes negative when overrides exceed the total', () => {
    expect(spreadMeasures(4, 3, { 0: 10 })).toEqual([10, 0, 0])
  })

  it('ignores overrides for systems that no longer exist', () => {
    expect(spreadMeasures(8, 2, { 5: 3 })).toEqual([4, 4])
  })

  it('returns all zeros when the total is zero', () => {
    expect(spreadMeasures(0, 3, {})).toEqual([0, 0, 0])
  })

  it('returns an empty list when there are no systems', () => {
    expect(spreadMeasures(10, 0, {})).toEqual([])
  })
})
