import { describe, expect, it } from 'vitest'
import {
  ZOOM_MAX,
  ZOOM_MIN,
  clampZoom,
  formatDocumentSummary,
  stepZoom,
} from './viewportControls.js'

describe('clampZoom', () => {
  it('leaves in-range values untouched', () => {
    expect(clampZoom(100)).toBe(100)
  })

  it('clamps to the documented bounds', () => {
    expect(clampZoom(0)).toBe(ZOOM_MIN)
    expect(clampZoom(5000)).toBe(ZOOM_MAX)
  })

  it('rounds fractional input', () => {
    expect(clampZoom(99.6)).toBe(100)
  })

  it('falls back to 100 for non-numeric input', () => {
    expect(clampZoom(Number.NaN)).toBe(100)
    expect(clampZoom(undefined)).toBe(100)
  })
})

describe('stepZoom', () => {
  it('steps up and down by the fixed step', () => {
    expect(stepZoom(100, 1)).toBe(110)
    expect(stepZoom(100, -1)).toBe(90)
  })

  it('does not step past the bounds', () => {
    expect(stepZoom(ZOOM_MAX, 1)).toBe(ZOOM_MAX)
    expect(stepZoom(ZOOM_MIN, -1)).toBe(ZOOM_MIN)
  })
})

describe('formatDocumentSummary', () => {
  it('joins format, orientation and staff count', () => {
    expect(formatDocumentSummary({ paperSize: 'A4', orientation: 'portrait', staffCount: 12 }))
      .toBe('A4 · Portrait · 12 staves')
  })

  it('uses the singular for a single staff', () => {
    expect(formatDocumentSummary({ paperSize: 'A3', orientation: 'landscape', staffCount: 1 }))
      .toBe('A3 · Landscape · 1 stave')
  })

  it('omits the staff count when it is unknown', () => {
    expect(formatDocumentSummary({ paperSize: 'A4', orientation: 'portrait', staffCount: 0 }))
      .toBe('A4 · Portrait')
  })

  // App.vue's staffCount computed returns null when a custom count is invalid.
  it('omits a null staff count rather than printing a placeholder', () => {
    expect(formatDocumentSummary({ paperSize: 'A4', orientation: 'portrait', staffCount: null }))
      .toBe('A4 · Portrait')
  })
})
