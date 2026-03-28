const getSharedSystemGroups = (systemDefinitions = []) => {
  const primaryGroups = systemDefinitions?.[0]?.groups
  if (Array.isArray(primaryGroups) && primaryGroups.length > 0) {
    return primaryGroups
  }

  const fallbackSystem = (systemDefinitions || []).find(
    (system) => Array.isArray(system?.groups) && system.groups.length > 0
  )

  return Array.isArray(fallbackSystem?.groups) ? fallbackSystem.groups : []
}

export const buildZeroGapOverrides = (count) => Array(Math.max(0, count - 1)).fill(0)

export const normalizeGapOverrides = (count, overrides = []) =>
  Array.from({ length: Math.max(0, count - 1) }, (_, index) => {
    const value = Number(overrides[index] ?? 0)
    return Number.isFinite(value) ? Math.max(0, value) : 0
  })

export const createStaffGapSequence = (
  count,
  baseGap,
  baseOverrides = [],
  extraOverrides = []
) => {
  const gaps = []

  for (let index = 0; index < Math.max(0, count - 1); index += 1) {
    const override = Number(baseOverrides[index] ?? 0)
    const resolvedGap = Number.isFinite(override) && override > 0
      ? override
      : baseGap
    const extraGap = Number(extraOverrides[index] ?? 0)

    gaps.push(
      Math.max(0, resolvedGap) + (Number.isFinite(extraGap) ? Math.max(0, extraGap) : 0)
    )
  }

  return gaps
}

export const getNormalizedStaffGapAfter = (staffIndex, staffDefinitions = [], staffCount = staffDefinitions.length) => {
  if (staffIndex < 0 || staffIndex >= Math.max(0, staffCount - 1)) return 0

  const value = Number(staffDefinitions?.[staffIndex]?.gapAfter ?? 0)
  return Number.isFinite(value) ? Math.max(0, value) : 0
}

export const buildBaseGapOverrides = (
  count,
  staffDefinitions = [],
  legacyOverrides = []
) => {
  const nextCount = Math.max(0, count - 1)
  const normalizedLegacy = normalizeGapOverrides(count, legacyOverrides)

  return Array.from({ length: nextCount }, (_, index) => {
    const staffGap = getNormalizedStaffGapAfter(index, staffDefinitions, count)
    if (staffGap > 0) return staffGap
    return normalizedLegacy[index] ?? 0
  })
}

export const buildGroupGapExtras = (count, systemDefinitions = []) => {
  const extras = Array(Math.max(0, count - 1)).fill(0)
  const groups = getSharedSystemGroups(systemDefinitions)

  for (const group of groups) {
    const gapIndex = Number(group?.endStaffIndex)
    const gapValue = Number(group?.spaceAfter ?? 0)

    if (
      Number.isFinite(gapIndex) &&
      gapIndex >= 0 &&
      gapIndex < extras.length &&
      Number.isFinite(gapValue) &&
      gapValue > 0
    ) {
      extras[gapIndex] = Math.max(extras[gapIndex], gapValue)
    }
  }

  return extras
}
