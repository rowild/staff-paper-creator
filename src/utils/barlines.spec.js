import { describe, expect, it } from 'vitest'
import {
  BARLINE_SPAN_MODES,
  BARLINE_STYLES,
  drawBarline,
  getBarlineSpans,
  getFullScoreSpan,
  getGroupBarlineSpans,
  getMeasureBarlineXs,
  getTickSpans,
  mergeSpans,
  resolveGroupSpansBarline,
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

const createStubContext = () => {
  const calls = { moveTo: [], lineTo: [], lineWidths: [], strokes: 0 }

  return {
    calls,
    save() {},
    restore() {},
    beginPath() {},
    stroke() { calls.strokes += 1 },
    moveTo(x, y) { calls.moveTo.push([x, y]) },
    lineTo(x, y) { calls.lineTo.push([x, y]) },
    setLineWidth(width) { calls.lineWidths.push(width) },
    setStrokeStyle() {},
    setLineCap() {},
  }
}

describe('drawBarline', () => {
  const spans = [{ top: 0, bottom: 100 }]

  it('draws one stroke for a single barline, centred on x', () => {
    const ctx = createStubContext()
    drawBarline(ctx, 200, spans, { style: BARLINE_STYLES.SINGLE })

    expect(ctx.calls.moveTo).toEqual([[200, 0]])
    expect(ctx.calls.lineTo).toEqual([[200, 100]])
    expect(ctx.calls.lineWidths).toEqual([1.5])
  })

  it('draws two thin strokes for a double barline', () => {
    const ctx = createStubContext()
    drawBarline(ctx, 200, spans, { style: BARLINE_STYLES.DOUBLE })

    expect(ctx.calls.moveTo).toEqual([[196, 0], [200, 0]])
    expect(ctx.calls.lineWidths).toEqual([1.5, 1.5])
  })

  it('draws thin then thick for a final barline, thick on the outside', () => {
    const ctx = createStubContext()
    drawBarline(ctx, 200, spans, { style: BARLINE_STYLES.FINAL })

    expect(ctx.calls.moveTo).toEqual([[194, 0], [200, 0]])
    expect(ctx.calls.lineWidths).toEqual([1.5, 4.5])
  })

  it('merges overlapping spans before drawing', () => {
    const ctx = createStubContext()
    drawBarline(ctx, 200, [{ top: 0, bottom: 100 }, { top: 60, bottom: 220 }], {
      style: BARLINE_STYLES.SINGLE,
    })

    expect(ctx.calls.moveTo).toEqual([[200, 0]])
    expect(ctx.calls.lineTo).toEqual([[200, 220]])
  })

  it('draws nothing when there are no spans', () => {
    const ctx = createStubContext()
    drawBarline(ctx, 200, [], { style: BARLINE_STYLES.SINGLE })

    expect(ctx.calls.strokes).toBe(0)
  })
})

describe('getTickSpans', () => {
  // Each staff here is 40 tall, so one spatium is 10 and a default tick runs
  // from 5 above the top line to 5 below it.
  it('centres a one-spatium stroke on each covered staff top line', () => {
    const spans = [{ top: 0, bottom: 100 }]
    expect(getTickSpans(spans, positions)).toEqual([
      { top: -5, bottom: 5 },
      { top: 55, bottom: 65 },
    ])
  })

  it('skips staves outside the spans', () => {
    const spans = [{ top: 120, bottom: 220 }]
    expect(getTickSpans(spans, positions)).toEqual([
      { top: 115, bottom: 125 },
      { top: 175, bottom: 185 },
    ])
  })

  it('scales the stroke with the requested number of spatia', () => {
    const spans = [{ top: 0, bottom: 40 }]
    expect(getTickSpans(spans, positions, 2)).toEqual([{ top: -10, bottom: 10 }])
  })

  it('derives the spatium per staff, so an overridden staff scales with it', () => {
    const mixed = [
      { staveTop: 0, staveBottom: 40 },   // spatium 10
      { staveTop: 60, staveBottom: 140 }, // spatium 20
    ]
    expect(getTickSpans([{ top: 0, bottom: 140 }], mixed)).toEqual([
      { top: -5, bottom: 5 },
      { top: 50, bottom: 70 },
    ])
  })

  it('returns nothing when there are no spans', () => {
    expect(getTickSpans([], positions)).toEqual([])
  })
})

describe('drawBarline with the new styles', () => {
  const spans = [{ top: 0, bottom: 100 }]

  it('draws nothing at all for an invisible barline', () => {
    const ctx = createStubContext()
    drawBarline(ctx, 200, spans, { style: BARLINE_STYLES.INVISIBLE })

    expect(ctx.calls.strokes).toBe(0)
    expect(ctx.calls.moveTo).toEqual([])
  })

  it('draws a tick as a single thin stroke over whatever spans it is given', () => {
    const ctx = createStubContext()
    drawBarline(ctx, 200, [{ top: 0, bottom: 16 }], { style: BARLINE_STYLES.TICK })

    expect(ctx.calls.moveTo).toEqual([[200, 0]])
    expect(ctx.calls.lineTo).toEqual([[200, 16]])
    expect(ctx.calls.lineWidths).toEqual([1.5])
  })
})

describe('resolveGroupSpansBarline', () => {
  it('defaults to true for bracket and brace groups', () => {
    expect(resolveGroupSpansBarline({ connectorType: 'BRACKET' })).toBe(true)
    expect(resolveGroupSpansBarline({ connectorType: 'BRACE' })).toBe(true)
  })

  it('defaults to false for single and double line groups', () => {
    expect(resolveGroupSpansBarline({ connectorType: 'SINGLE' })).toBe(false)
    expect(resolveGroupSpansBarline({ connectorType: 'DOUBLE' })).toBe(false)
  })

  it('respects an explicit value over the default', () => {
    expect(resolveGroupSpansBarline({ connectorType: 'BRACKET', spansBarline: false })).toBe(false)
    expect(resolveGroupSpansBarline({ connectorType: 'SINGLE', spansBarline: true })).toBe(true)
  })
})
