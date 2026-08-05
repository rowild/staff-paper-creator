import { describe, expect, it } from 'vitest'
import {
  buildBaseGapOverrides,
  buildGroupGapExtras,
  calculateGapCompressionScale,
  createStaffGapSequence,
  fitGapSequenceToHeight,
  fitStaffLayoutToHeight,
  fitSystemSpacingToHeight,
  resolveSystemSpacing,
} from './staffGapUtils'
import { buildStaffMetrics, calculateTotalStaffHeight } from './staffMetrics.js'
import { PAPER_SIZES, calculatePaperDimensions } from '../js/paperUtils.js'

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

describe('calculateGapCompressionScale', () => {
  it('reports the effective fraction of requested inter-stave spacing', () => {
    expect(calculateGapCompressionScale([50, 50, 50], [20, 20, 20])).toBeCloseTo(0.4)
  })

  it('returns one when no positive gap was requested', () => {
    expect(calculateGapCompressionScale([0, 0], [0, 0])).toBe(1)
  })
})

describe('fitSystemSpacingToHeight', () => {
  it('reduces system spacing when the complete requested layout cannot fit', () => {
    expect(fitSystemSpacingToHeight({
      systemsOnPage: 2,
      requestedSpacing: 100,
      availableHeight: 1000,
      naturalSystemHeight: 600,
    })).toBeCloseTo(100 * (1000 / 1300))
  })

  it('restores the requested spacing when the available height grows', () => {
    expect(fitSystemSpacingToHeight({
      systemsOnPage: 2,
      requestedSpacing: 100,
      availableHeight: 1400,
      naturalSystemHeight: 600,
    })).toBe(100)
  })
})

describe('fitStaffLayoutToHeight', () => {
  const paperCases = Object.keys(PAPER_SIZES).flatMap((paperSize) =>
    ['portrait', 'landscape'].map((orientation) => [paperSize, orientation])
  )

  it('compresses gaps before changing staff geometry', () => {
    const metrics = buildStaffMetrics(4, [], 10, 4, 4)
    const fitted = fitStaffLayoutToHeight(metrics, [50, 50, 50], 540)

    expect(fitted.staffMetrics).toBe(metrics)
    expect(calculateTotalStaffHeight(fitted.staffMetrics)).toBe(480)
    expect(fitted.gapSequence).toEqual([20, 20, 20])
  })

  it('scales staff geometry and explicit gaps together when staves alone overflow', () => {
    const metrics = buildStaffMetrics(12, [], 10, 4, 4)
    const fitted = fitStaffLayoutToHeight(metrics, Array(11).fill(10), 1080)
    const fittedHeight = calculateTotalStaffHeight(fitted.staffMetrics)
      + fitted.gapSequence.reduce((sum, gap) => sum + gap, 0)

    expect(fitted.staffMetrics).toHaveLength(12)
    expect(fitted.scale).toBeCloseTo(1080 / 1550)
    expect(fitted.gapSequence[0]).toBeCloseTo(10 * fitted.scale)
    expect(fittedHeight).toBeCloseTo(1080)
  })

  it.each(paperCases)(
    'keeps all 12 staves inside %s %s margins',
    (paperSize, orientation) => {
      const dimensions = calculatePaperDimensions(paperSize, 150, orientation)
      const topMargin = 80
      const bottomMargin = 80
      const availableHeight = dimensions.height - topMargin - bottomMargin
      const fitted = fitStaffLayoutToHeight(
        buildStaffMetrics(12, [], 10, 4, 4),
        Array(11).fill(10),
        availableHeight
      )
      const renderedBottom = topMargin
        + calculateTotalStaffHeight(fitted.staffMetrics)
        + fitted.gapSequence.reduce((sum, gap) => sum + gap, 0)

      expect(fitted.staffMetrics).toHaveLength(12)
      expect(renderedBottom).toBeLessThanOrEqual(dimensions.height - bottomMargin + 0.001)
    }
  )

  it('preserves relative per-staff spatium overrides while fitting', () => {
    const fitted = fitStaffLayoutToHeight(
      buildStaffMetrics(2, [{ spatiumOverride: 10 }, { spatiumOverride: 15 }], 10, 4, 4),
      [20],
      200
    )

    expect(
      fitted.staffMetrics[1].spacingBetweenLinesPx
      / fitted.staffMetrics[0].spacingBetweenLinesPx
    ).toBeCloseTo(1.5)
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
