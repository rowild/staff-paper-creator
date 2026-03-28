import { describe, expect, it } from 'vitest'
import {
  buildStaffMetrics,
  calculateStaffMetrics,
  calculateTotalStaffHeight,
  resolveStaffClefScale,
  resolveStaffSpatiumValue,
} from './staffMetrics.js'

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
