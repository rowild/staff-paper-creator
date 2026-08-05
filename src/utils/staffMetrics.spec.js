import { describe, expect, it } from 'vitest'
import {
  buildStaffMetrics,
  calculateStaffMetrics,
  calculateTotalStaffHeight,
  fitStaffMetricsToHeight,
  getMinimumEffectiveGlobalSpatium,
  resolveStaffClefScale,
  resolveStaffSpatiumValue,
} from './staffMetrics.js'
import { PAPER_SIZES, calculatePaperDimensions } from '../js/paperUtils.js'

describe('resolveStaffSpatiumValue', () => {
  it('prefers a positive per-staff override', () => {
    expect(resolveStaffSpatiumValue({ spatiumOverride: 14 }, 8)).toBe(14)
  })

  it('falls back to the global spatium when unset', () => {
    expect(resolveStaffSpatiumValue({ spatiumOverride: 0 }, 8)).toBe(8)
  })
})

describe('resolveStaffClefScale', () => {
  it('returns a positive per-staff scale', () => {
    expect(resolveStaffClefScale({ clefScale: 1.25 })).toBe(1.25)
  })

  it('falls back to 1 for invalid values', () => {
    expect(resolveStaffClefScale({ clefScale: 0 })).toBe(1)
  })
})

describe('calculateStaffMetrics', () => {
  it('derives visible and full heights from the effective spatium', () => {
    expect(calculateStaffMetrics(12, 4, 4)).toEqual({
      spacingBetweenLinesPx: 12,
      spaceAboveLn: 4,
      spaceBelowLn: 4,
      staffHeight: 48,
      fullStaffHeight: 144,
      spaceAbovePx: 48,
      spaceBelowPx: 48,
    })
  })
})

describe('buildStaffMetrics', () => {
  it('builds metrics per staff using overrides where present', () => {
    const metrics = buildStaffMetrics(
      3,
      [{ spatiumOverride: 0 }, { spatiumOverride: 12 }, {}],
      8,
      4,
      4
    )

    expect(metrics.map((entry) => entry.spacingBetweenLinesPx)).toEqual([8, 12, 8])
    expect(calculateTotalStaffHeight(metrics)).toBe(96 + 144 + 96)
  })
})

describe('fitStaffMetricsToHeight', () => {
  const paperCases = Object.keys(PAPER_SIZES).flatMap((paperSize) =>
    ['portrait', 'landscape'].map((orientation) => [paperSize, orientation])
  )
  const staffCounts = [4, 7, 10, 12, 13, 16, 19, 22, 24]

  it.each(paperCases)(
    'fits every supported staff-count preset within %s %s default margins',
    (paperSize, orientation) => {
      const dimensions = calculatePaperDimensions(paperSize, 150, orientation)
      const availableHeight = dimensions.height - 80 - 80

      for (const staffCount of staffCounts) {
        const fitted = fitStaffMetricsToHeight(
          buildStaffMetrics(staffCount, [], 10, 4, 4),
          availableHeight
        )

        expect(fitted).toHaveLength(staffCount)
        expect(calculateTotalStaffHeight(fitted)).toBeLessThanOrEqual(availableHeight + 0.001)
      }
    }
  )

  it('scales A5 portrait metrics proportionally instead of dropping staves', () => {
    const natural = buildStaffMetrics(12, [], 10, 4, 4)
    const fitted = fitStaffMetricsToHeight(natural, 1080)

    expect(fitted).toHaveLength(12)
    expect(fitted[0].spacingBetweenLinesPx).toBeCloseTo(7.5)
    expect(calculateTotalStaffHeight(fitted)).toBeCloseTo(1080)
  })

  it('leaves metrics unchanged when they already fit', () => {
    const natural = buildStaffMetrics(12, [], 10, 4, 4)

    expect(fitStaffMetricsToHeight(natural, 1600)).toEqual(natural)
  })
})

describe('getMinimumEffectiveGlobalSpatium', () => {
  it('detects when page fitting renders the global spatium below its requested value', () => {
    const natural = buildStaffMetrics(12, [], 10, 4, 4)
    const fitted = fitStaffMetricsToHeight(natural, 1080)

    expect(getMinimumEffectiveGlobalSpatium([fitted], [], 12)).toBeCloseTo(7.5)
    expect(getMinimumEffectiveGlobalSpatium([
      fitStaffMetricsToHeight(natural, 1600),
    ], [], 12)).toBe(10)
  })

  it('reads a staff that uses the global value when other staves have overrides', () => {
    const staffDefinitions = [{ spatiumOverride: 14 }, { spatiumOverride: 0 }]
    const metrics = buildStaffMetrics(2, staffDefinitions, 8, 4, 4)

    expect(getMinimumEffectiveGlobalSpatium([metrics], staffDefinitions, 2)).toBe(8)
  })

  it('returns null when every staff has an individual spatium override', () => {
    const staffDefinitions = [{ spatiumOverride: 12 }, { spatiumOverride: 14 }]
    const metrics = buildStaffMetrics(2, staffDefinitions, 8, 4, 4)

    expect(getMinimumEffectiveGlobalSpatium([metrics], staffDefinitions, 2)).toBeNull()
  })
})
