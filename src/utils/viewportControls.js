/**
 * Zoom arithmetic and the top-bar document summary.
 *
 * Extracted from App.vue so the top bar and the wheel handler share one
 * definition of the zoom bounds.
 */

export const ZOOM_MIN = 10
export const ZOOM_MAX = 1000
export const ZOOM_STEP = 10

export const clampZoom = (percent) => {
  const value = Number(percent)

  if (!Number.isFinite(value)) return 100

  return Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Math.round(value)))
}

export const stepZoom = (percent, direction) => (
  clampZoom(clampZoom(percent) + (direction >= 0 ? ZOOM_STEP : -ZOOM_STEP))
)

const titleCase = (value) => (
  typeof value === 'string' && value.length > 0
    ? value[0].toUpperCase() + value.slice(1)
    : ''
)

export const formatDocumentSummary = ({ paperSize, orientation, staffCount }) => {
  const parts = [paperSize, titleCase(orientation)].filter(Boolean)

  if (Number(staffCount) > 0) {
    parts.push(`${staffCount} ${Number(staffCount) === 1 ? 'stave' : 'staves'}`)
  }

  return parts.join(' · ')
}
