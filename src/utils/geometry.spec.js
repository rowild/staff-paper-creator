/**
 * Geometry Utilities - Unit Tests
 * 
 * Tests for hit detection and spatial calculation functions.
 * Following TDD: these tests drive the implementation in geometry.js
 */

import { describe, it, expect } from 'vitest'
import {
  isPointInRect,
  isPointInCircle,
  isPointNearVerticalLine,
  doRangesOverlap,
  snapToStaveIndex,
  boundingBoxFromPoints,
  clamp
} from './geometry'

describe('isPointInRect', () => {
  const rect = { x: 10, y: 20, width: 100, height: 50 }

  it('returns true for point inside rectangle', () => {
    expect(isPointInRect(50, 40, rect)).toBe(true)
  })

  it('returns true for point on edge', () => {
    expect(isPointInRect(10, 20, rect)).toBe(true)  // top-left corner
    expect(isPointInRect(110, 70, rect)).toBe(true) // bottom-right corner
  })

  it('returns false for point outside rectangle', () => {
    expect(isPointInRect(5, 40, rect)).toBe(false)   // left of rect
    expect(isPointInRect(120, 40, rect)).toBe(false) // right of rect
    expect(isPointInRect(50, 10, rect)).toBe(false)  // above rect
    expect(isPointInRect(50, 80, rect)).toBe(false)  // below rect
  })
})

describe('isPointInCircle', () => {
  const center = { x: 50, y: 50 }
  const radius = 20

  it('returns true for point at center', () => {
    expect(isPointInCircle(50, 50, center, radius)).toBe(true)
  })

  it('returns true for point inside circle', () => {
    expect(isPointInCircle(55, 55, center, radius)).toBe(true)
  })

  it('returns true for point on edge', () => {
    expect(isPointInCircle(70, 50, center, radius)).toBe(true) // exactly on edge
  })

  it('returns false for point outside circle', () => {
    expect(isPointInCircle(80, 50, center, radius)).toBe(false)
    expect(isPointInCircle(50, 80, center, radius)).toBe(false)
  })
})

describe('isPointNearVerticalLine', () => {
  const lineX = 100
  const lineTop = 50
  const lineBottom = 200
  const tolerance = 10

  it('returns true for point on the line', () => {
    expect(isPointNearVerticalLine(100, 100, lineX, lineTop, lineBottom, tolerance)).toBe(true)
  })

  it('returns true for point within tolerance', () => {
    expect(isPointNearVerticalLine(95, 100, lineX, lineTop, lineBottom, tolerance)).toBe(true)
    expect(isPointNearVerticalLine(105, 100, lineX, lineTop, lineBottom, tolerance)).toBe(true)
  })

  it('returns false for point outside horizontal tolerance', () => {
    expect(isPointNearVerticalLine(85, 100, lineX, lineTop, lineBottom, tolerance)).toBe(false)
    expect(isPointNearVerticalLine(115, 100, lineX, lineTop, lineBottom, tolerance)).toBe(false)
  })

  it('returns false for point outside vertical bounds', () => {
    expect(isPointNearVerticalLine(100, 40, lineX, lineTop, lineBottom, tolerance)).toBe(false)
    expect(isPointNearVerticalLine(100, 210, lineX, lineTop, lineBottom, tolerance)).toBe(false)
  })
})

describe('doRangesOverlap', () => {
  it('returns true for overlapping ranges', () => {
    expect(doRangesOverlap(0, 10, 5, 15)).toBe(true)
    expect(doRangesOverlap(5, 15, 0, 10)).toBe(true)
  })

  it('returns true for contained ranges', () => {
    expect(doRangesOverlap(0, 20, 5, 15)).toBe(true)
    expect(doRangesOverlap(5, 15, 0, 20)).toBe(true)
  })

  it('returns true for touching ranges', () => {
    expect(doRangesOverlap(0, 10, 10, 20)).toBe(true)
  })

  it('returns false for non-overlapping ranges', () => {
    expect(doRangesOverlap(0, 5, 10, 20)).toBe(false)
    expect(doRangesOverlap(10, 20, 0, 5)).toBe(false)
  })

  it('handles reversed ranges', () => {
    expect(doRangesOverlap(10, 0, 5, 15)).toBe(true)
    expect(doRangesOverlap(0, 10, 15, 5)).toBe(true)
  })
})

describe('snapToStaveIndex', () => {
  const stavePositions = [
    { index: 0, centerY: 100 },
    { index: 1, centerY: 200 },
    { index: 2, centerY: 300 },
    { index: 3, centerY: 400 },
  ]

  it('snaps to exact position', () => {
    expect(snapToStaveIndex(200, stavePositions)).toBe(1)
  })

  it('snaps to nearest stave', () => {
    expect(snapToStaveIndex(180, stavePositions)).toBe(1) // closer to 200 than 100
    expect(snapToStaveIndex(260, stavePositions)).toBe(2) // closer to 300 than 200
  })

  it('snaps to first stave for positions above', () => {
    expect(snapToStaveIndex(50, stavePositions)).toBe(0)
  })

  it('snaps to last stave for positions below', () => {
    expect(snapToStaveIndex(500, stavePositions)).toBe(3)
  })

  it('returns 0 for empty array', () => {
    expect(snapToStaveIndex(100, [])).toBe(0)
  })
})

describe('boundingBoxFromPoints', () => {
  it('creates bounding box from two points', () => {
    const p1 = { x: 10, y: 20 }
    const p2 = { x: 50, y: 80 }
    const box = boundingBoxFromPoints(p1, p2)
    
    expect(box).toEqual({
      x: 10,
      y: 20,
      width: 40,
      height: 60
    })
  })

  it('handles reversed points', () => {
    const p1 = { x: 50, y: 80 }
    const p2 = { x: 10, y: 20 }
    const box = boundingBoxFromPoints(p1, p2)
    
    expect(box).toEqual({
      x: 10,
      y: 20,
      width: 40,
      height: 60
    })
  })

  it('handles same point (zero-size box)', () => {
    const p = { x: 50, y: 50 }
    const box = boundingBoxFromPoints(p, p)
    
    expect(box).toEqual({
      x: 50,
      y: 50,
      width: 0,
      height: 0
    })
  })
})

describe('clamp', () => {
  it('returns value when within range', () => {
    expect(clamp(5, 0, 10)).toBe(5)
  })

  it('returns min when value is below', () => {
    expect(clamp(-5, 0, 10)).toBe(0)
  })

  it('returns max when value is above', () => {
    expect(clamp(15, 0, 10)).toBe(10)
  })

  it('handles equal min and max', () => {
    expect(clamp(5, 10, 10)).toBe(10)
  })
})
