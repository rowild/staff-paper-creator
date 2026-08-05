import { describe, expect, it } from 'vitest'
import { isPointInCircle, isPointInRect, isPointNearVerticalLine } from './geometry'

describe('isPointInRect', () => {
  const rect = { x: 10, y: 20, width: 100, height: 50 }

  it('includes points inside and on the rectangle edge', () => {
    expect(isPointInRect(50, 40, rect)).toBe(true)
    expect(isPointInRect(10, 20, rect)).toBe(true)
    expect(isPointInRect(110, 70, rect)).toBe(true)
  })

  it('excludes points outside the rectangle', () => {
    expect(isPointInRect(5, 40, rect)).toBe(false)
    expect(isPointInRect(120, 40, rect)).toBe(false)
    expect(isPointInRect(50, 10, rect)).toBe(false)
    expect(isPointInRect(50, 80, rect)).toBe(false)
  })
})

describe('isPointInCircle', () => {
  const center = { x: 50, y: 50 }
  const radius = 20

  it('includes points inside and on the circle edge', () => {
    expect(isPointInCircle(50, 50, center, radius)).toBe(true)
    expect(isPointInCircle(55, 55, center, radius)).toBe(true)
    expect(isPointInCircle(70, 50, center, radius)).toBe(true)
  })

  it('excludes points outside the circle', () => {
    expect(isPointInCircle(80, 50, center, radius)).toBe(false)
    expect(isPointInCircle(50, 80, center, radius)).toBe(false)
  })
})

describe('isPointNearVerticalLine', () => {
  it('uses the configured horizontal tolerance and vertical bounds', () => {
    expect(isPointNearVerticalLine(100, 100, 100, 50, 200, 10)).toBe(true)
    expect(isPointNearVerticalLine(95, 100, 100, 50, 200, 10)).toBe(true)
    expect(isPointNearVerticalLine(85, 100, 100, 50, 200, 10)).toBe(false)
    expect(isPointNearVerticalLine(100, 210, 100, 50, 200, 10)).toBe(false)
  })
})
