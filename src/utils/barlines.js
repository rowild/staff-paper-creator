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
