import {
  setRenderContextLineCap,
  setRenderContextLineWidth,
  setRenderContextStrokeStyle,
} from './renderContext.js'

export const BARLINE_SPAN_MODES = Object.freeze({
  GROUPS_ONLY: 'groups-only',
  FULL_SCORE: 'full-score',
})

export const mergeSpans = (spans = []) => {
  const sorted = [...spans].sort((a, b) => a.top - b.top)
  const merged = []

  for (const span of sorted) {
    const last = merged[merged.length - 1]

    if (!last || span.top > last.bottom) {
      merged.push({ ...span })
      continue
    }

    last.bottom = Math.max(last.bottom, span.bottom)
  }

  return merged
}

export const getFullScoreSpan = (staffPositions = []) => {
  const topPosition = staffPositions[0]
  const bottomPosition = staffPositions[staffPositions.length - 1]

  if (!topPosition || !bottomPosition) return null

  return { top: topPosition.staveTop, bottom: bottomPosition.staveBottom }
}

export const getGroupBarlineSpans = (groups = [], staffPositions = []) =>
  groups
    .filter((group) => group?.spansBarline === true)
    .map((group) => {
      const topPosition = staffPositions[group.startStaffIndex]
      const bottomPosition = staffPositions[group.endStaffIndex]

      if (!topPosition || !bottomPosition) return null

      return { top: topPosition.staveTop, bottom: bottomPosition.staveBottom }
    })
    .filter(Boolean)

// "Groups only" means exactly that: no group, no barline. There is deliberately
// no fallback to a full-height line when the group list is empty, because that
// made adding a first bracket silently remove barlines from every other staff.
export const getBarlineSpans = (spanMode, groups = [], staffPositions = []) => {
  if (spanMode === BARLINE_SPAN_MODES.FULL_SCORE) {
    const span = getFullScoreSpan(staffPositions)
    return span ? [span] : []
  }

  return mergeSpans(getGroupBarlineSpans(groups, staffPositions))
}

export const getMeasureBarlineXs = (staffLeftX, staffWidth, measureCount) => {
  const count = Math.trunc(Number(measureCount))
  const width = Number(staffWidth)
  const left = Number(staffLeftX)

  if (!Number.isFinite(count) || count < 2) return []
  if (!Number.isFinite(width) || width <= 0) return []
  if (!Number.isFinite(left)) return []

  const positions = []

  for (let index = 1; index < count; index += 1) {
    positions.push(left + (width * index) / count)
  }

  return positions
}

// Overrides are sparse and keyed by system index. Systems without an override
// share whatever the total leaves over, earlier systems taking the remainder.
export const spreadMeasures = (total, systemCount, overrides = {}) => {
  const count = Math.max(0, Math.trunc(Number(systemCount)) || 0)
  const counts = new Array(count).fill(0)

  if (count === 0) return counts

  const freeIndexes = []
  let overrideSum = 0

  for (let index = 0; index < count; index += 1) {
    const override = Number(overrides?.[index])

    if (Number.isFinite(override)) {
      counts[index] = Math.max(0, Math.trunc(override))
      overrideSum += counts[index]
      continue
    }

    freeIndexes.push(index)
  }

  if (freeIndexes.length === 0) return counts

  const requested = Math.max(0, Math.trunc(Number(total)) || 0)
  const remaining = Math.max(0, requested - overrideSum)
  const base = Math.floor(remaining / freeIndexes.length)
  const extra = remaining % freeIndexes.length

  freeIndexes.forEach((systemIndex, position) => {
    counts[systemIndex] = base + (position < extra ? 1 : 0)
  })

  return counts
}

const BARLINE_SPANNING_CONNECTOR_TYPES = new Set(['BRACKET', 'BRACE'])

// Defaulting from connector type reproduces the behaviour of the old
// ACCOLADE_CONNECTOR_TYPES set, so saved presets render unchanged.
export const resolveGroupSpansBarline = (group = {}) => {
  if (typeof group.spansBarline === 'boolean') return group.spansBarline

  return BARLINE_SPANNING_CONNECTOR_TYPES.has(group.connectorType)
}

export const BARLINE_STYLES = Object.freeze({
  INVISIBLE: 'invisible',
  TICK: 'tick',
  SINGLE: 'single',
  DOUBLE: 'double',
  FINAL: 'final',
})

const THIN_WIDTH = 1.5
const THICK_WIDTH = 4.5

// A tick is one spatium long and sits centred on the staff's top line — half of
// it above the line, half below.
export const DEFAULT_TICK_SPATIA = 1

// A staff spans four spaces between its five lines, so the spatium is a quarter
// of the staff height. Deriving it per staff rather than from the global setting
// means a staff with a spatium override gets a tick scaled to match it.
const STAFF_SPACES = 4

// Each stroke is { dx, width }. dx is measured from the barline's x, and the
// outermost stroke always sits at dx 0 so switching style never moves the line
// a single barline would have drawn.
//
// A tick uses the same single stroke as SINGLE — what makes it a tick is the
// short spans it is handed, not a different stroke. INVISIBLE has no strokes,
// so it occupies its slot in the picker while drawing nothing.
const STYLE_STROKES = Object.freeze({
  [BARLINE_STYLES.INVISIBLE]: [],
  [BARLINE_STYLES.TICK]: [{ dx: 0, width: THIN_WIDTH }],
  [BARLINE_STYLES.SINGLE]: [{ dx: 0, width: THIN_WIDTH }],
  [BARLINE_STYLES.DOUBLE]: [
    { dx: -4, width: THIN_WIDTH },
    { dx: 0, width: THIN_WIDTH },
  ],
  [BARLINE_STYLES.FINAL]: [
    { dx: -6, width: THIN_WIDTH },
    { dx: 0, width: THICK_WIDTH },
  ],
})

// A tick hangs from each staff's own top line, so it cannot use the merged
// spans other styles share — those run straight through the gaps between
// staves. Convert them to one short span per staff the spans cover.
export const getTickSpans = (spans = [], staffPositions = [], lengthInSpatia = DEFAULT_TICK_SPATIA) => {
  if (spans.length === 0) return []

  const spatia = Number.isFinite(Number(lengthInSpatia))
    ? Number(lengthInSpatia)
    : DEFAULT_TICK_SPATIA

  return staffPositions
    .filter((position) =>
      spans.some((span) => position.staveTop >= span.top && position.staveBottom <= span.bottom)
    )
    .map((position) => {
      const spatium = (position.staveBottom - position.staveTop) / STAFF_SPACES
      const half = (spatium * spatia) / 2

      return {
        top: position.staveTop - half,
        bottom: position.staveTop + half,
      }
    })
}

export const drawBarline = (
  ctx,
  x,
  spans = [],
  { style = BARLINE_STYLES.SINGLE, color = '#000000' } = {}
) => {
  if (!ctx) return

  const merged = mergeSpans(spans)
  if (merged.length === 0) return

  const strokes = STYLE_STROKES[style] || STYLE_STROKES[BARLINE_STYLES.SINGLE]

  ctx.save()
  setRenderContextStrokeStyle(ctx, color)
  setRenderContextLineCap(ctx, 'butt')

  for (const stroke of strokes) {
    setRenderContextLineWidth(ctx, stroke.width)

    for (const span of merged) {
      ctx.beginPath()
      ctx.moveTo(x + stroke.dx, span.top)
      ctx.lineTo(x + stroke.dx, span.bottom)
      ctx.stroke()
    }
  }

  ctx.restore()
}
